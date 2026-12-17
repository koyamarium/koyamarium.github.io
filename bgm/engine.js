'use strict';
const $=id=>document.getElementById(id), tr=(ja,english)=>document.documentElement.lang==='en'?english:ja;
const rand=Math.random,pick=a=>a[Math.floor(rand()*a.length)], hz=n=>440*2**((n-69)/12), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
for(let i=0;i<17;i++){const b=document.createElement('i');b.style.setProperty('--i',Math.min(i,16-i));$('bars').append(b)}
const types={maj:[0,4,7,11],min:[0,3,7,10],dom:[0,4,7,10],six:[0,4,7,9],min6:[0,3,7,9]};
const major=[[[0,'maj'],[9,'min'],[2,'min'],[7,'dom']],[[0,'maj'],[5,'maj'],[2,'min'],[7,'dom']],[[2,'min'],[7,'dom'],[0,'maj'],[0,'six']],[[0,'maj'],[4,'min'],[5,'maj'],[7,'dom']]];
const minor=[[[0,'min'],[8,'maj'],[5,'min'],[7,'dom']],[[0,'min'],[3,'maj'],[10,'dom'],[0,'min6']],[[0,'min'],[5,'min'],[8,'maj'],[7,'dom']]];
const styles={jazz:{name:'Cafe Jazz',bpm:[76,98],beats:4,lead:'piano'},piano:{name:'Quiet Piano',bpm:[58,76],beats:4,lead:'piano'},ambient:{name:'Ambient',bpm:[48,60],beats:4,lead:'pad'},bossa:{name:'Bossa Nova',bpm:[96,116],beats:4,lead:'guitar'},waltz:{name:'Cafe Waltz',bpm:[76,100],beats:3,lead:'vibes'}};
const noteNames=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],suffix={maj:'maj7',min:'m7',dom:'7',six:'6',min6:'m6'};
let ctx,master,wet,noise,trackBus,trackWet,rev,timer,playing=false,next=0,beat=0,bar=0,track=0,song,skip=false,cache=new Map(),starting=false;
function createSong(previous,requested){
 const candidates=Object.keys(styles).filter(k=>k!==previous?.mode);
 const adjacent={jazz:['bossa','waltz','piano'],bossa:['jazz','waltz'],waltz:['piano','jazz','bossa'],piano:['ambient','waltz','jazz'],ambient:['piano','waltz']};
 const mode=requested==='auto'?pick(previous?adjacent[previous.mode]:candidates):requested, s=styles[mode];
 const keys=Array.from({length:12},(_,i)=>48+i).filter(k=>k!==previous?.key);
 const related=previous?keys.filter(k=>[2,5,7,10].includes((k-previous.key+12)%12)):keys;
 const key=pick(related.length?related:keys), isMinor=rand()<.32, pool=isMinor?minor:major;
 const prog=pick(pool), bridge=pick(pool.filter(p=>p!==prog));
 const raw=s.bpm[0]+rand()*(s.bpm[1]-s.bpm[0]);
 const bpm=Math.round(previous?clamp(previous.bpm+clamp(raw-previous.bpm,-24,24),s.bpm[0],s.bpm[1]):raw);
 const bars=Math.max(16,Math.round(300*bpm/(60*s.beats)/4)*4);
 const motif=Array.from({length:4*s.beats},()=>({degree:Math.floor(rand()*4),oct:rand()<.25?12:0,on:rand()<.78,off:rand()<.3}));
 const namesA=['Quiet','Amber','Silver','Morning','Passing','Soft','Evening','Gentle','Autumn','Distant','Velvet','Hidden'],namesB=['Light','Terrace','Window','Rain','Garden','River','Clouds','Steps','Harbor','Breeze','Coffee','Horizon'];
 let title;do{title=pick(namesA)+' '+pick(namesB)}while(title===previous?.title);
 return {title,mode,key,isMinor,prog,bridge,bpm,bars,motif,lead:mode==='jazz'?pick(['piano','vibes','guitar']):s.lead,beats:s.beats};
}
function wire(node,g,t,d,v,pan=0){
 node.connect(g);const p=ctx.createStereoPanner?ctx.createStereoPanner():null;if(p){p.pan.value=pan;g.connect(p);p.connect(trackBus);p.connect(trackWet)}else{g.connect(trackBus);g.connect(trackWet)}
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 return ()=>{node.disconnect();g.disconnect();if(p)p.disconnect()};
}
// Fractional-delay plucked string with pluck-position comb and body modes.
// Parameters are original illustrative estimates, not fitted recordings.
function stringBuffer(n,kind){
 const id=kind+':'+n;if(cache.has(id))return cache.get(id);
 const sr=ctx.sampleRate,f=hz(n),delay=sr/f-.5,N=Math.max(2,Math.floor(delay)),frac=clamp(delay-N,0,1),len=Math.ceil(sr*(kind==='bass'?3.4:2.8)),buf=ctx.createBuffer(1,len,sr),out=buf.getChannelData(0),ring=new Float32Array(N+2);
 const pluck=kind==='bass'?.24:.18, comb=Math.max(1,Math.round(N*pluck)),exc=Float32Array.from({length:N+2},()=>rand()*2-1);
 for(let i=0;i<ring.length;i++)ring[i]=.65*(exc[i]-exc[(i+comb)%ring.length]);
 let idx=0,low=0,prev=0,peak=0;const loss=Math.exp(-1/(f*(kind==='bass'?1.8:1.25))),modes=(kind==='bass'?[[95,.16,5],[180,.09,7],[310,.06,11]]:[[105,.15,7],[195,.12,10],[390,.06,16]]).map(([fr,g,q])=>{const R=Math.exp(-Math.PI*fr/(q*sr));return {a:2*R*Math.cos(2*Math.PI*fr/sr),b:-R*R,g:g*(1-R),y1:0,y2:0}});
 for(let i=0;i<len;i++){const x=ring[(idx+ring.length-N)%ring.length],y=ring[(idx+ring.length-N-1)%ring.length],z=x*(1-frac)+y*frac;ring[idx]=loss*(z+prev)*.5;prev=z;idx=(idx+1)%ring.length;
 low+=(kind==='bass'?.10:.22)*(z-low);let body=0;for(const m of modes){const v=m.a*m.y1+m.b*m.y2+m.g*z;m.y2=m.y1;m.y1=v;body+=v}const attack=Math.min(1,i/(sr*.003));out[i]=attack*(kind==='bass'?(.78*low+.22*z+body):(.55*z+.45*low+body));peak=Math.max(peak,Math.abs(out[i]))}
 if(peak>0)for(let i=0;i<len;i++)out[i]*=.78/peak;
 if(cache.size>=64)cache.delete(cache.keys().next().value);cache.set(id,buf);return buf;
}
let pianoData=null,pianoLoad=null,pianoOffsets=[];
function loadPiano(){if(pianoLoad)return pianoLoad;pianoLoad=fetch('/bgm/amy-piano-params.json').then(r=>{if(!r.ok)throw Error('Piano parameters unavailable');return r.json()}).then(p=>{let sum=0;pianoOffsets=p.num_harmonics.map(n=>{const start=sum;sum+=n;return start});if(sum!==p.harmonics_freq.length||sum!==p.harmonics_mags.length)throw Error('Invalid piano data');pianoData=p;return p}).catch(e=>{pianoLoad=null;throw e});return pianoLoad}
function measuredPiano(n,t,d,v,pan){
 const p=pianoData;let ni=0;for(let i=1;i<p.notes.length;i++)if(Math.abs(p.notes[i]-n)<Math.abs(p.notes[ni]-n))ni=i;
 const vi=v>.065?2:v>.035?1:0, index=ni*p.velocities.length+vi, offset=pianoOffsets[index], count=p.num_harmonics[index], ratio=2**((n-p.notes[ni])/12), times=p.sample_times_ms;
 const profiles=[];for(let j=0;j<count;j++){const i=offset+j,f=440*2**((p.harmonics_freq[i]-6900)/1200)*ratio;if(f>ctx.sampleRate*.45)continue;const a=p.harmonics_mags[i].map(x=>10**((x-130)/20));profiles.push({f,a,peak:Math.max(...a)})}
 profiles.sort((a,b)=>b.peak-a.peak);const selected=profiles.slice(0,24),norm=Math.max(.000001,selected.reduce((s,p)=>s+p.peak,0));
 const bus=ctx.createGain(),panner=ctx.createStereoPanner?ctx.createStereoPanner():null;if(panner){panner.pan.value=pan;bus.connect(panner);panner.connect(trackBus);panner.connect(trackWet)}else{bus.connect(trackBus);bus.connect(trackWet)}
 let left=selected.length;if(!left){bus.disconnect();if(panner)panner.disconnect();return}
 const release=Math.min(4.096,Math.max(.09,d)),end=t+release+.11;
 for(const q of selected){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=q.f;o.connect(g).connect(bus);const scale=v*1.85/norm;g.gain.setValueAtTime(0,t);let last=0;for(let j=0;j<times.length;j++){const sec=times[j]/1000;if(sec>release){const prev=j?times[j-1]/1000:0;const a0=j?q.a[j-1]:0;last=(a0+(q.a[j]-a0)*(release-prev)/(sec-prev))*scale;g.gain.linearRampToValueAtTime(last,t+release);break}last=q.a[j]*scale;g.gain.linearRampToValueAtTime(last,t+sec)}g.gain.setTargetAtTime(0,t+release,.025);o.onended=()=>{o.disconnect();g.disconnect();if(--left===0){bus.disconnect();if(panner)panner.disconnect()}};o.start(t);o.stop(end)}
}
function tone(n,t,d,v,kind='piano',pan=0){
 if(!playing||!Number.isFinite(n))return;
 t=Math.max(ctx.currentTime+.003,t+(rand()-.5)*.024);d=Math.max(.09,d);v*=.83+rand()*.34;
 if(kind==='piano'&&pianoData){measuredPiano(n,t,d,v,pan);return}
 if(kind==='guitar'||kind==='bass'){
  const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=stringBuffer(n,kind);src.playbackRate.value=1;const clean=wire(src,g,t,d,v*(kind==='bass'?.72:.85),pan);src.onended=clean;src.start(t);src.stop(t+Math.min(d+.03,src.buffer.duration));return;
 }
 const partials=kind==='piano'?[[1,1],[2,.38],[3,.23],[4,.13],[5,.09],[6,.05]]:kind==='vibes'?[[1,.85],[4,.19],[9.2,.045],[16.2,.012]]:[[1,.8],[2,.10],[3,.035]];
 for(const [p,w] of partials){const f=hz(n)*p*(kind==='piano'?Math.sqrt(1+.00012*p*p)/Math.sqrt(1+.00012):1);if(f>ctx.sampleRate*.45)continue;
 const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*(1+(rand()-.5)*.0008);const decay=kind==='piano'?Math.max(.07,d/(1+.19*(p-1))):kind==='vibes'?Math.max(.08,Math.min(2.6,d*1.7/(1+.24*(p-1)))):d;const clean=wire(o,g,t,decay,v*w,pan);
 if(kind==='pad'){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v*w),t+Math.min(.22,decay*.4));g.gain.exponentialRampToValueAtTime(.0001,t+decay)}
 if(kind==='vibes'&&p===1){const lfo=ctx.createOscillator(),depth=ctx.createGain();lfo.frequency.value=5.2;depth.gain.value=v*.055;lfo.connect(depth).connect(g.gain);lfo.start(t);lfo.stop(t+decay);o.onended=()=>{lfo.disconnect();depth.disconnect();clean()}}else o.onended=clean;o.start(t);o.stop(t+decay+.025)}
}
function brush(t,v){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;f.type='highpass';f.frequency.value=3800;s.connect(f).connect(g);g.connect(trackBus);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.095);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect()};s.start(t);s.stop(t+.1)}
function startSong(at=ctx.currentTime+.04){
 const previous=trackBus,oldWet=trackWet;
 if(previous){previous.gain.cancelScheduledValues(at);previous.gain.setValueAtTime(previous.gain.value,at);previous.gain.linearRampToValueAtTime(0,at+2.2);if(oldWet){oldWet.gain.cancelScheduledValues(at);oldWet.gain.setTargetAtTime(0,at,.7)}const oldContext=ctx;setTimeout(()=>{try{previous.disconnect();oldWet?.disconnect()}catch{}},Math.max(0,(at-oldContext.currentTime+4)*1000))}
 trackBus=ctx.createGain();trackBus.gain.setValueAtTime(0,at);trackBus.gain.linearRampToValueAtTime(1,at+1.8);trackBus.connect(master);
 trackWet=ctx.createGain();trackWet.gain.value=.11;trackWet.connect(wet);
 song=createSong(song,$('style').value);track++;bar=0;beat=0;skip=false;$('tempo').value=song.bpm;$('tempo').oninput();
 $('track').textContent=tr('曲 ','Track ')+track+' · '+song.title+' · '+styles[song.mode].name+' · '+noteNames[song.key%12]+(song.isMinor?' minor':' major');
}
function voicing(root,chord,mode){const third=chord[1],seventh=chord[3];let notes=[root+12+third,root+12+seventh,root+24+chord[2]];if(mode==='ambient')notes.push(root+24);return notes.map(n=>{while(n>78)n-=12;while(n<53)n+=12;return n}).sort((a,b)=>a-b)}
function tick(){if(!playing)return;if(next<ctx.currentTime-.3)next=ctx.currentTime+.05;
 while(next<ctx.currentTime+.16){
  if(beat===0&&(skip||bar>=song.bars))startSong(next);
  const t=next,sp=60/Number($('tempo').value),mode=song.mode,ending=bar>=song.bars-2,intro=bar<2,bridge=bar>=song.bars*.42&&bar<song.bars*.63,prog=bridge?song.bridge:song.prog;
  let c=ending?[0,song.isMinor?'min':'maj']:prog[bar%prog.length],root=song.key+c[0],chord=types[c[1]],lead=song.lead;
  if(beat===0){$('count').textContent=(bar+1)+' / '+song.bars+tr(' 小節',' bars');$('harmony').textContent=tr('コード：','Chord: ')+noteNames[root%12]+suffix[c[1]];
   for(const [i,n] of voicing(root,chord,mode).entries())tone(n,t+i*.035,sp*(mode==='ambient'?3.5:mode==='piano'?1.4:1.5),mode==='piano'?.018:.024,mode==='ambient'?'pad':mode==='bossa'?'guitar':'piano',-.18);
  }
  if(mode==='piano'&&beat===0){tone(root,t,sp*1.1,.027,'piano',-.14)}else if(mode!=='ambient'&&mode!=='piano'&&(mode==='jazz'||mode==='bossa'||beat===0||beat===2)){tone(root-12+(beat===0?0:pick([0,7,12])),t,sp*.86,.10,'bass',-.12)}
  if(!ending&&(mode==='jazz'||mode==='bossa')){if(beat===1||beat===3)brush(t+.015,.023);if(rand()<.75)brush(t+sp*(mode==='jazz'?.66:.5),.009);if(beat===2||mode==='bossa'&&beat===1)for(const x of chord)tone(root+12+x,t+sp*.12,sp*.62,.021,mode==='bossa'?'guitar':'piano',-.25)}
  if((mode==='piano'&&beat===2&&!ending)||mode==='waltz')tone(root+12+chord[beat%4],t+sp*.33,sp*.64,.020,'piano',-.2);
  let m=song.motif[(bar%4)*song.beats+beat],degree=(m.degree+(bridge?1:0))%4;
  if(!intro&&!ending&&m.on&&(mode!=='ambient'||beat%2===0))tone(root+12+chord[degree]+m.oct,t+sp*(m.off?.48:.04),sp*(mode==='ambient'?2.3:mode==='piano'?.85:.75),mode==='piano'?.052:.060,lead,.20);
  if(ending&&bar===song.bars-1&&beat===0)tone(root+24,t,sp*song.beats*.85,.08,lead,.24);
  beat++;if(beat===song.beats){beat=0;bar++}next+=sp;
 }}
$('tempo').oninput=()=>{$('bpm').textContent=$('tempo').value+' BPM'};
$('volume').oninput=()=>{$('vol').textContent=$('volume').value+'%';if(playing)master.gain.setTargetAtTime(Number($('volume').value)/100*.72,ctx.currentTime,.08)};
$('style').onchange=()=>{if(playing)skip=true};
$('nextSong').onclick=()=>{if(playing)skip=true};
let playbackGeneration=0;
function stopPlayback(){
 playbackGeneration++;playing=false;starting=false;clearInterval(timer);timer=null;
 const old=ctx;ctx=null;
 // Silence the output synchronously: lifecycle events may freeze timers immediately.
 try{if(master&&old){master.gain.cancelScheduledValues(old.currentTime);master.gain.setValueAtTime(0,old.currentTime);master.disconnect()}}catch{}
 if(old&&old.state!=='closed')old.close().catch(()=>{});
 master=null;trackBus=null;trackWet=null;wet=null;rev=null;noise=null;cache.clear();
 document.body.classList.remove('on');$('status').textContent=tr('停止中','Stopped');$('play').textContent=tr('▶ 再生する','▶ Play');$('play').disabled=false;$('nextSong').disabled=true;
}
$('play').onclick=async()=>{
 if(playing||starting){stopPlayback();return}
 const generation=++playbackGeneration;starting=true;const button=$('play');button.disabled=true;
 try{
  const current=new(window.AudioContext||window.webkitAudioContext)();ctx=current;
  await current.resume();if(generation!==playbackGeneration)return;
  await loadPiano();if(generation!==playbackGeneration||ctx!==current||current.state==='closed')return;
  cache.clear();master=ctx.createGain();master.gain.value=Number($('volume').value)/100*.72;const comp=ctx.createDynamicsCompressor();comp.threshold.value=-20;comp.knee.value=18;comp.ratio.value=2.5;comp.attack.value=.025;comp.release.value=.25;master.connect(comp).connect(ctx.destination);
 wet=ctx.createGain();wet.gain.value=.68;rev=ctx.createConvolver();const ir=ctx.createBuffer(2,Math.ceil(ctx.sampleRate*1.35),ctx.sampleRate);for(let ch=0;ch<2;ch++){const a=ir.getChannelData(ch),sr=ctx.sampleRate;let low=0;for(let i=Math.floor(sr*.027);i<a.length;i++){low+=.17*((rand()*2-1)-low);a[i]=low*Math.exp(-6.91*i/(sr*1.05))*.4}for(const [ms,v] of [[12,.32],[23,.24],[39,.16],[57,.10]])a[Math.round(sr*(ms+(ch?3:0))/1000)]+=v}rev.buffer=ir;const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=180;wet.connect(rev).connect(hp).connect(master);
 noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.12),ctx.sampleRate);const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rand()*2-1;
 song=null;trackBus=null;trackWet=null;track=0;playing=true;next=ctx.currentTime+.12;startSong(next);timer=setInterval(tick,35);tick();document.body.classList.add('on');button.textContent=tr('■ 停止する','■ Stop');$('status').textContent=tr('● リアルタイム作曲中','● Composing in real time');$('nextSong').disabled=false;

 }catch(e){
  if(generation!==playbackGeneration)return;
  stopPlayback();$('status').textContent=tr('再生エラー：','Playback error: ')+e.message;
 }finally{if(generation===playbackGeneration){starting=false;button.disabled=false}}
};
document.addEventListener('auto-bgm-stop',stopPlayback);
window.addEventListener('pagehide',stopPlayback);
window.addEventListener('beforeunload',stopPlayback);
document.addEventListener('visibilitychange',()=>{if(playing&&!document.hidden&&next<ctx.currentTime-.3)next=ctx.currentTime+.1});
