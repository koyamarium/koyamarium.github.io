'use strict';
const $=id=>document.getElementById(id), en=document.documentElement.lang==='en', tr=(ja,english)=>en?english:ja;
const rand=Math.random,pick=a=>a[Math.floor(rand()*a.length)], hz=n=>440*2**((n-69)/12), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
for(let i=0;i<17;i++){const b=document.createElement('i');b.style.setProperty('--i',Math.min(i,16-i));$('bars').append(b)}
const types={maj:[0,4,7,11],min:[0,3,7,10],dom:[0,4,7,10],six:[0,4,7,9],min6:[0,3,7,9]};
const major=[[[0,'maj'],[9,'min'],[2,'min'],[7,'dom']],[[0,'maj'],[5,'maj'],[2,'min'],[7,'dom']],[[2,'min'],[7,'dom'],[0,'maj'],[0,'six']],[[0,'maj'],[4,'min'],[5,'maj'],[7,'dom']]];
const minor=[[[0,'min'],[8,'maj'],[5,'min'],[7,'dom']],[[0,'min'],[3,'maj'],[10,'dom'],[0,'min6']],[[0,'min'],[5,'min'],[8,'maj'],[7,'dom']]];
const styles={jazz:{name:'Cafe Jazz',bpm:[76,98],beats:4,lead:'piano'},piano:{name:'Quiet Piano',bpm:[58,76],beats:4,lead:'piano'},ambient:{name:'Ambient',bpm:[48,60],beats:4,lead:'pad'},bossa:{name:'Bossa Nova',bpm:[96,116],beats:4,lead:'guitar'},waltz:{name:'Cafe Waltz',bpm:[76,100],beats:3,lead:'vibes'}};
const noteNames=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],suffix={maj:'maj7',min:'m7',dom:'7',six:'6',min6:'m6'};
let ctx,master,wet,noise,timer,playing=false,next=0,beat=0,bar=0,track=0,song,skip=false,cache=new Map(),starting=false;
function createSong(previous,requested){
 const candidates=Object.keys(styles).filter(k=>k!==previous?.mode);
 const mode=requested==='auto'?pick(candidates):requested, s=styles[mode];
 const keys=Array.from({length:12},(_,i)=>48+i).filter(k=>k!==previous?.key);
 const key=pick(keys), isMinor=rand()<.32, pool=isMinor?minor:major;
 const prog=pick(pool), bridge=pick(pool.filter(p=>p!==prog));
 const bpm=Math.round(s.bpm[0]+rand()*(s.bpm[1]-s.bpm[0]));
 const bars=Math.max(16,Math.round(300*bpm/(60*s.beats)/4)*4);
 const motif=Array.from({length:4*s.beats},()=>({degree:Math.floor(rand()*4),oct:rand()<.25?12:0,on:rand()<.78,off:rand()<.3}));
 return {mode,key,isMinor,prog,bridge,bpm,bars,motif,lead:mode==='jazz'?pick(['piano','vibes','guitar']):s.lead,beats:s.beats};
}
function wire(node,g,t,d,v,pan=0){
 node.connect(g);const p=ctx.createStereoPanner?ctx.createStereoPanner():null;if(p){p.pan.value=pan;g.connect(p);p.connect(master);p.connect(wet)}else{g.connect(master);g.connect(wet)}
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 return ()=>{node.disconnect();g.disconnect();if(p)p.disconnect()};
}
function stringBuffer(n,kind){
 const id=kind+':'+n;if(cache.has(id))return cache.get(id);
 const sr=ctx.sampleRate,N=Math.max(2,Math.round(sr/hz(n)-.5)),len=Math.ceil(sr*(kind==='bass'?3:2.4)),buf=ctx.createBuffer(1,len,sr),out=buf.getChannelData(0),ring=new Float32Array(N);
 for(let i=0;i<N;i++)ring[i]=(rand()*2-1)*.75;
 let idx=0,body=0,prev=0,decay=kind==='bass'?.9985:.997;
 for(let i=0;i<len;i++){let x=ring[idx],y=ring[(idx+1)%N];ring[idx]=decay*(x+y)*.5;idx=(idx+1)%N;body+=.075*(x-body);out[i]=(kind==='bass'?.72*body+.28*x:.68*x+.32*body)*.8;prev=x}
 if(cache.size>=64)cache.delete(cache.keys().next().value);cache.set(id,buf);return buf;
}
let pianoData=null,pianoLoad=null,pianoOffsets=[];
function loadPiano(){if(pianoLoad)return pianoLoad;pianoLoad=fetch('/bgm/amy-piano-params.json').then(r=>{if(!r.ok)throw Error('Piano parameters unavailable');return r.json()}).then(p=>{let sum=0;pianoOffsets=p.num_harmonics.map(n=>{const start=sum;sum+=n;return start});if(sum!==p.harmonics_freq.length||sum!==p.harmonics_mags.length)throw Error('Invalid piano data');pianoData=p;return p}).catch(e=>{pianoLoad=null;throw e});return pianoLoad}
function measuredPiano(n,t,d,v,pan){
 const p=pianoData;let ni=0;for(let i=1;i<p.notes.length;i++)if(Math.abs(p.notes[i]-n)<Math.abs(p.notes[ni]-n))ni=i;
 const vi=v>.065?2:v>.035?1:0, index=ni*p.velocities.length+vi, offset=pianoOffsets[index], count=p.num_harmonics[index], ratio=2**((n-p.notes[ni])/12), times=p.sample_times_ms;
 const profiles=[];for(let j=0;j<count;j++){const i=offset+j,f=440*2**((p.harmonics_freq[i]-6900)/1200)*ratio;if(f>ctx.sampleRate*.45)continue;const a=p.harmonics_mags[i].map(x=>10**((x-130)/20));profiles.push({f,a,peak:Math.max(...a)})}
 profiles.sort((a,b)=>b.peak-a.peak);const selected=profiles.slice(0,24),norm=Math.max(.000001,selected.reduce((s,p)=>s+p.peak,0));
 const bus=ctx.createGain(),panner=ctx.createStereoPanner?ctx.createStereoPanner():null;if(panner){panner.pan.value=pan;bus.connect(panner);panner.connect(master);panner.connect(wet)}else{bus.connect(master);bus.connect(wet)}
 let left=selected.length;if(!left){bus.disconnect();if(panner)panner.disconnect();return}
 const release=Math.min(4.096,Math.max(.09,d)),end=t+release+.11;
 for(const q of selected){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=q.f;o.connect(g).connect(bus);const scale=v*2.3/norm;g.gain.setValueAtTime(0,t);let last=0;for(let j=0;j<times.length;j++){const sec=times[j]/1000;if(sec>release){const prev=j?times[j-1]/1000:0;const a0=j?q.a[j-1]:0;last=(a0+(q.a[j]-a0)*(release-prev)/(sec-prev))*scale;g.gain.linearRampToValueAtTime(last,t+release);break}last=q.a[j]*scale;g.gain.linearRampToValueAtTime(last,t+sec)}g.gain.setTargetAtTime(0,t+release,.025);o.onended=()=>{o.disconnect();g.disconnect();if(--left===0){bus.disconnect();if(panner)panner.disconnect()}};o.start(t);o.stop(end)}
}
function tone(n,t,d,v,kind='piano',pan=0){
 if(!playing||!Number.isFinite(n))return;
 t=Math.max(ctx.currentTime+.003,t+(rand()-.5)*.024);d=Math.max(.09,d);v*=.83+rand()*.34;
 if(kind==='piano'&&pianoData){measuredPiano(n,t,d,v,pan);return}
 if(kind==='guitar'||kind==='bass'){
  const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=stringBuffer(n,kind);src.playbackRate.value=hz(n)/(ctx.sampleRate/(Math.round(ctx.sampleRate/hz(n)-.5)+.5));const clean=wire(src,g,t,d,v,pan);src.onended=clean;src.start(t);src.stop(t+Math.min(d+.03,src.buffer.duration));return;
 }
 const partials=kind==='piano'?[[1,1],[2,.38],[3,.23],[4,.13],[5,.09],[6,.05]]:kind==='vibes'?[[1,1],[4,.16],[9.2,.055]]:[[1,.8],[2,.10],[3,.035]];
 for(const [p,w] of partials){const f=hz(n)*p*(kind==='piano'?Math.sqrt(1+.00012*p*p)/Math.sqrt(1+.00012):1);if(f>ctx.sampleRate*.45)continue;
 const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*(1+(rand()-.5)*.0008);const decay=kind==='piano'?Math.max(.07,d/(1+.19*(p-1))):d;const clean=wire(o,g,t,decay,v*w,pan);
 if(kind==='pad'){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v*w),t+Math.min(.22,decay*.4));g.gain.exponentialRampToValueAtTime(.0001,t+decay)}
 o.onended=clean;o.start(t);o.stop(t+decay+.025)}
}
function brush(t,v){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;f.type='highpass';f.frequency.value=3800;s.connect(f).connect(g);g.connect(master);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.095);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect()};s.start(t);s.stop(t+.1)}
function startSong(){song=createSong(song,$('style').value);track++;bar=0;beat=0;skip=false;$('tempo').value=song.bpm;$('tempo').oninput();$('track').textContent=tr('曲 ','Track ')+track+' · '+styles[song.mode].name+' · '+noteNames[song.key%12]+(song.isMinor?' minor':' major');}
function tick(){if(!playing)return;if(next<ctx.currentTime-.3)next=ctx.currentTime+.05;
 while(next<ctx.currentTime+.16){
  if(beat===0&&(skip||bar>=song.bars))startSong();
  const t=next,sp=60/Number($('tempo').value),mode=song.mode,ending=bar>=song.bars-2,intro=bar<2,bridge=bar>=song.bars*.42&&bar<song.bars*.63,prog=bridge?song.bridge:song.prog;
  let c=ending?[0,song.isMinor?'min':'maj']:prog[bar%prog.length],root=song.key+c[0],chord=types[c[1]],lead=song.lead;
  if(beat===0){$('count').textContent=(bar+1)+' / '+song.bars+tr(' 小節',' bars');$('harmony').textContent=tr('コード：','Chord: ')+noteNames[root%12]+suffix[c[1]];
   for(const [i,x] of chord.entries())tone(root+12+x,t+i*.022,sp*(mode==='ambient'?3.5:1.65),.027,mode==='ambient'?'pad':mode==='bossa'?'guitar':'piano',-.22);
  }
  if(mode!=='ambient'&&(mode==='jazz'||mode==='bossa'||beat===0||beat===2)){tone(root-12+(beat===0?0:pick([0,7,12])),t,sp*.86,.13,'bass',-.12)}
  if(!ending&&(mode==='jazz'||mode==='bossa')){if(beat===1||beat===3)brush(t+.015,.023);if(rand()<.75)brush(t+sp*(mode==='jazz'?.66:.5),.009);if(beat===2||mode==='bossa'&&beat===1)for(const x of chord)tone(root+12+x,t+sp*.12,sp*.62,.021,mode==='bossa'?'guitar':'piano',-.25)}
  if(mode==='piano'||mode==='waltz')tone(root+12+chord[beat%4],t+sp*.33,sp*.8,.035,'piano',-.25);
  let m=song.motif[(bar%4)*song.beats+beat],degree=(m.degree+(bridge?1:0))%4;
  if(!intro&&!ending&&m.on&&(mode!=='ambient'||beat%2===0))tone(root+12+chord[degree]+m.oct,t+sp*(m.off?.48:.04),sp*(mode==='ambient'?2.3:.75),.067,lead,.24);
  if(ending&&bar===song.bars-1&&beat===0)tone(root+24,t,sp*song.beats*.85,.08,lead,.24);
  beat++;if(beat===song.beats){beat=0;bar++}next+=sp;
 }}
$('tempo').oninput=()=>{$('bpm').textContent=$('tempo').value+' BPM'};
$('volume').oninput=()=>{$('vol').textContent=$('volume').value+'%';if(playing)master.gain.setTargetAtTime(Number($('volume').value)/100*.72,ctx.currentTime,.08)};
$('style').onchange=()=>{if(playing)skip=true};
$('nextSong').onclick=()=>{if(playing)skip=true};
$('play').onclick=async()=>{if(starting)return;starting=true;const button=$('play');button.disabled=true;
 try{if(playing){playing=false;clearInterval(timer);master.gain.setTargetAtTime(.0001,ctx.currentTime,.02);const old=ctx;await new Promise(r=>setTimeout(r,130));await old.close();cache.clear();document.body.classList.remove('on');$('status').textContent=tr('停止中','Stopped');button.textContent=tr('▶ 再生する','▶ Play');$('nextSong').disabled=true}
 else{ctx=new(window.AudioContext||window.webkitAudioContext)();await ctx.resume();await loadPiano();cache.clear();master=ctx.createGain();master.gain.value=Number($('volume').value)/100*.72;const comp=ctx.createDynamicsCompressor();master.connect(comp).connect(ctx.destination);
 wet=ctx.createGain();wet.gain.value=.12;const rev=ctx.createConvolver(),ir=ctx.createBuffer(2,Math.ceil(ctx.sampleRate*1.1),ctx.sampleRate);for(let ch=0;ch<2;ch++){const a=ir.getChannelData(ch);for(let i=0;i<a.length;i++)a[i]=(rand()*2-1)*Math.pow(1-i/a.length,3)*.36}rev.buffer=ir;wet.connect(rev).connect(master);
 noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.12),ctx.sampleRate);const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rand()*2-1;
 song=null;track=0;playing=true;startSong();next=ctx.currentTime+.12;timer=setInterval(tick,35);tick();document.body.classList.add('on');button.textContent=tr('■ 停止する','■ Stop');$('status').textContent=tr('● リアルタイム作曲中','● Composing in real time');$('nextSong').disabled=false}
 }catch(e){playing=false;clearInterval(timer);if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});$('status').textContent=tr('再生エラー：','Playback error: ')+e.message;document.body.classList.remove('on');button.textContent=tr('▶ 再生する','▶ Play');$('nextSong').disabled=true}finally{starting=false;button.disabled=false}};
document.addEventListener('visibilitychange',()=>{if(playing&&!document.hidden&&next<ctx.currentTime-.3)next=ctx.currentTime+.1});
