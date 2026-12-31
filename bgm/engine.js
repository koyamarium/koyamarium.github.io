
'use strict';
const $=id=>document.getElementById(id), tr=(ja,english)=>document.documentElement.lang==='en'?english:ja;
const rand=Math.random,pick=a=>a[Math.floor(rand()*a.length)], hz=n=>440*2**((n-69)/12), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
for(let i=0;i<17;i++){const b=document.createElement('i');b.style.setProperty('--i',Math.min(i,16-i));$('bars').append(b)}
const types={maj:[0,4,7,11],min:[0,3,7,10],dom:[0,4,7,10],six:[0,4,7,9],min6:[0,3,7,9]};
const major=[[[0,'maj'],[9,'min'],[2,'min'],[7,'dom']],[[0,'maj'],[5,'maj'],[2,'min'],[7,'dom']],[[2,'min'],[7,'dom'],[0,'maj'],[0,'six']],[[0,'maj'],[4,'min'],[5,'maj'],[7,'dom']]];
const minor=[[[0,'min'],[8,'maj'],[5,'min'],[7,'dom']],[[0,'min'],[3,'maj'],[10,'dom'],[0,'min6']],[[0,'min'],[5,'min'],[8,'maj'],[7,'dom']]];
const styles={jazz:{name:'Cafe Jazz',bpm:[76,98],beats:4,lead:'piano'},piano:{name:'Quiet Piano',bpm:[58,76],beats:4,lead:'piano'},ambient:{name:'Ambient',bpm:[48,60],beats:4,lead:'pad'},bossa:{name:'Bossa Nova',bpm:[96,116],beats:4,lead:'guitar'},groove:{name:'Electric Groove',bpm:[82,98],beats:4,lead:'electric'},daily:{name:'Daily Acoustic',bpm:[90,112],beats:4,lead:'piano'},waltz:{name:'Cafe Waltz',bpm:[76,100],beats:3,lead:'vibes'}};
const noteNames=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],suffix={maj:'maj7',min:'m7',dom:'7',six:'6',min6:'m6'};
let ctx,master,wet,noise,trackBus,trackWet,rev,timer,playing=false,next=0,beat=0,bar=0,track=0,song,skip=false,cache=new Map(),starting=false;
let vocalPlayer=null,lastVocalId=null;
function createSong(previous,requested){
 const candidates=Object.keys(styles).filter(k=>k!==previous?.mode);
 const adjacent={jazz:['bossa','waltz','piano','daily'],bossa:['jazz','waltz','daily'],groove:['daily','jazz'],daily:['bossa','jazz','piano','groove'],waltz:['piano','jazz','bossa'],piano:['ambient','waltz','jazz'],ambient:['piano','waltz']};
 const mode=requested==='auto'?pick(previous?adjacent[previous.mode]:candidates):requested, s=styles[mode];
 const keys=Array.from({length:12},(_,i)=>48+i).filter(k=>k!==previous?.key);
 const related=previous?keys.filter(k=>[2,5,7,10].includes((k-previous.key+12)%12)):keys;
 const key=pick(related.length?related:keys), isMinor=rand()<(mode==='daily'?.08:mode==='groove'?.48:.32), pool=isMinor?minor:major;
 const prog=pick(pool), bridge=pick(pool.filter(p=>p!==prog));
 const raw=s.bpm[0]+rand()*(s.bpm[1]-s.bpm[0]);
 const bpm=Math.round(previous?clamp(previous.bpm+clamp(raw-previous.bpm,-24,24),s.bpm[0],s.bpm[1]):raw);
 const bars=Math.max(16,Math.round(300*bpm/(60*s.beats)/4)*4);
 const motif=Array.from({length:4*s.beats},()=>({degree:Math.floor(rand()*4),oct:rand()<.25?12:0,on:rand()<.78,off:rand()<.3}));
 const namesA=['Quiet','Amber','Silver','Morning','Passing','Soft','Evening','Gentle','Autumn','Distant','Velvet','Hidden'],namesB=['Light','Terrace','Window','Rain','Garden','River','Clouds','Steps','Harbor','Breeze','Coffee','Horizon'];
 let title;do{title=pick(namesA)+' '+pick(namesB)}while(title===previous?.title);
 const vocalMode=$('vocalMode')?.value||'off';let vocal=null;
 if(vocalMode!=='off'&&window.AutoBGMVocals){
  vocal=vocalMode==='auto'?window.AutoBGMVocals.choose(mode,previous?.vocal||lastVocalId):window.AutoBGMVocals.PRESETS.find(p=>p.id===vocalMode)?.id||null;
  if(vocal)lastVocalId=vocal;
 }
 return {title,mode,key,isMinor,prog,bridge,bpm,bars,motif,lead:mode==='jazz'?pick(['piano','vibes','guitar']):s.lead,beats:s.beats,vocal};
}
function wire(node,g,t,d,v,pan=0,branch=null){
 node.connect(g);const p=ctx.createStereoPanner?ctx.createStereoPanner():null;const route=node=>{if(branch)node.connect(branch);else{node.connect(trackBus);node.connect(trackWet)}};if(p){p.pan.value=pan;g.connect(p);route(p)}else route(g);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 return ()=>{node.disconnect();g.disconnect();if(p)p.disconnect()};
}
// Modal synthesis: original, idealized instrument parameters, not sampled audio.
// Each pluck has a slightly different excitation point, damping and finger noise.
function instrumentBuffer(n,kind,variant){
 const id=kind+':'+n+':'+variant;if(cache.has(id))return cache.get(id);
 const sr=Math.min(ctx.sampleRate,24000),f=hz(n),isBass=kind==='bass',isVibes=kind==='vibes',isPad=kind==='pad';
 const length=isPad?5:isVibes?4:isBass?3.2:2.8,len=Math.ceil(sr*length);
 const buf=ctx.createBuffer(1,len,sr),out=buf.getChannelData(0);
 const pluck=(isBass?.19:.21)+variant*.035,brightness=.9+variant*.095;
 const modes=isVibes?[[1,1,2.0],[4,.115,.48],[9.2,.036,.16],[16.2,.014,.065]]:
 isPad?[[1,1,4],[2,.22,3.5],[3,.055,2.5]]:
 Array.from({length:isBass?18:22},(_,i)=>{
  const k=i+1,fr=f*k;
  const body=(isBass?[[95,.65,55],[190,.26,80],[355,.14,130]]:[[105,.45,50],[205,.65,75],[380,.28,125],[730,.19,220]])
   .reduce((g,[center,a,bw])=>g+a/(1+((fr-center)/bw)**2),.72);
  const amp=Math.sin(Math.PI*k*pluck)/Math.sin(Math.PI*pluck)*k**(isBass?-1.25:-1.12)*body*brightness**((k-1)/4);
  const tau=(isBass?1.22:.95)/(1+(isBass?.22:.30)*(k-1)**1.18);
  return [k,amp,tau];
 });
 for(const [k,amp,tau] of modes){
  const freq=f*k*(isBass||kind==='guitar'?Math.sqrt((1+(isBass?.000018:.000045)*k*k)/(1+(isBass?.000018:.000045))):1);
  if(freq>sr*.43)continue;
  // The string is initially displaced (cosine); small variation comes from the pluck position.
  const phase=isPad?rand()*2*Math.PI:(isVibes?0:Math.PI*.5),w=2*Math.PI*freq/sr;
  let x=Math.sin(phase),y=Math.cos(phase),c=Math.cos(w),q=Math.sin(w),a=amp;
  const decay=Math.exp(-1/(sr*tau));
  const limit=Math.min(len,Math.ceil(sr*tau*8));
  for(let i=0;i<limit;i++){out[i]+=a*x;const z=x*c+y*q;y=y*c-x*q;x=z;a*=decay}
 }
 let peak=0,low=0,slow=0;const attack=isPad?.30:isVibes?.003:isBass?.006:.004;
 const tremHz=isVibes?4.6+variant*.25:.37,tw=2*Math.PI*tremHz/sr,tc=Math.cos(tw),ts=Math.sin(tw);let tx=isPad?Math.sin(variant):0,ty=isPad?Math.cos(variant):1;let transient=1;const td=Math.exp(-1/(sr*(isVibes?.009:.023)));
 for(let i=0;i<len;i++){
  const t=i/sr,white=rand()*2-1;low+=.16*(white-low);slow+=.025*(white-slow);
  const finger=(isPad?0:(isVibes?.018:isBass?.075:.065)*(low-slow)*transient);
  const fadeIn=Math.min(1,t/attack),fadeOut=Math.min(1,(length-t)/.16);
  const trem=isVibes?1-.12*(1-ty)*Math.min(1,t/.22):isPad?1+.065*tx:1;const tz=tx*tc+ty*ts;ty=ty*tc-tx*ts;tx=tz;transient*=td;
  out[i]=(out[i]+finger)*fadeIn*fadeOut*trem;peak=Math.max(peak,Math.abs(out[i]));
 }
 if(peak>0)for(let i=0;i<len;i++)out[i]*=.76/peak;
 if(cache.size>=64)cache.delete(cache.keys().next().value);cache.set(id,buf);return buf;
}
// Electric instruments: string modes -> magnetic pickup -> soft amplifier saturation -> speaker.
function electricBuffer(n,kind,variant){
 const id=kind+':'+n+':'+variant;if(cache.has(id))return cache.get(id);
 const sr=Math.min(ctx.sampleRate,24000),f=hz(n),bass=kind==='ebass',length=bass?2.6:2.8;
 const buf=ctx.createBuffer(1,Math.ceil(sr*length),sr),a=buf.getChannelData(0);
 const pluck=(bass?.17:.13)+variant*.023,pickup=bass?.23:.14;
 for(let k=1;k<=(bass?18:24);k++){
  const fr=f*k*Math.sqrt((1+.000025*k*k)/1.000025);if(fr>sr*.42)break;
  let amp=(Math.sin(Math.PI*k*pluck)*Math.sin(Math.PI*k*pickup))/(Math.sin(Math.PI*pluck)*Math.sin(Math.PI*pickup))*k**(bass?-1.45:-1.28);
  // Finite pickup width and string losses suppress the highest modes.
  amp*=Math.exp(-.028*k*k);const tau=(bass?1.34:1.1)/(1+(bass?.16:.21)*Math.pow(k-1,1.15)),decay=Math.exp(-1/(sr*tau));
  const w=2*Math.PI*fr/sr,c=Math.cos(w),q=Math.sin(w);let x=1,y=0;
  for(let i=0;i<Math.min(a.length,sr*tau*7);i++){a[i]+=amp*x;const z=x*c+y*q;y=y*c-x*q;x=z;amp*=decay}
 }
 let lp=0,hp=0,prev=0,peak=0,pick=1;const transient=Math.exp(-1/(sr*.015)),cut=bass?1250:3600,alpha=1-Math.exp(-2*Math.PI*cut/sr),dc=1-Math.exp(-2*Math.PI*45/sr);
 for(let i=0;i<a.length;i++){
  const white=rand()*2-1;prev+=.30*(white-prev);
  const raw=Math.tanh((bass?1.1:1.65)*(a[i]+(bass?.035:.10)*(white-prev)*pick));pick*=transient;
  lp+=alpha*(raw-lp);hp+=dc*(lp-hp);
  const t=i/sr;a[i]=(bass?.86*lp+.14*(lp-hp):lp-hp)*Math.min(1,t/.004)*Math.min(1,(length-t)/.11);
  peak=Math.max(peak,Math.abs(a[i]));
 }
 if(peak)for(let i=0;i<a.length;i++)a[i]*=.76/peak;
 if(cache.size>=64)cache.delete(cache.keys().next().value);cache.set(id,buf);return buf;
}
// Procedural kit: swept membrane mode, damped resonances, snare-wire noise.
function drumBuffer(kind,variant){
 const id='kit:'+kind+':'+variant;if(cache.has(id))return cache.get(id);
 const sr=Math.min(ctx.sampleRate,24000),len=Math.ceil(sr*(kind==='kick'?.4:.26));
 const b=ctx.createBuffer(1,len,sr),a=b.getChannelData(0);let phase=0,lp=0,peak=0;
 for(let i=0;i<len;i++){
  const t=i/sr,w=rand()*2-1;lp+=.18*(w-lp);
  if(kind==='kick'){phase+=2*Math.PI*(47+56*Math.exp(-t/.029))/sr;a[i]=Math.sin(phase)*Math.exp(-t/.083)+.10*(w-lp)*Math.exp(-t/.009)}
  else{const f=169+variant*8;a[i]=.40*Math.sin(2*Math.PI*f*t)*Math.exp(-t/.048)+.18*Math.sin(2*Math.PI*1.56*f*t)*Math.exp(-t/.028)+.71*(w-lp)*Math.exp(-t/.057)}
  a[i]*=Math.min(1,t/.002)*Math.min(1,(len-i)/(sr*.022));peak=Math.max(peak,Math.abs(a[i]));
 }
 if(peak)for(let i=0;i<len;i++)a[i]*=.85/peak;
 if(cache.size>=64)cache.delete(cache.keys().next().value);cache.set(id,b);return b;
}
function kitHit(t,v,kind){
 const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=drumBuffer(kind,Math.floor(rand()*3));src.connect(g).connect(trackBus);g.gain.value=v;src.onended=()=>{src.disconnect();g.disconnect()};src.start(Math.max(ctx.currentTime+.003,t));src.stop(Math.max(ctx.currentTime+.003,t)+src.buffer.duration);
}
function grooveComp(root,chord,t,sp,beat,bar,ending){
 const rhythm=bar%2===0?[[0,0],[.5,7],[0,0],[.5,chord[1]]]:[[0,0],[.5,chord[2]],[0,7],[.5,0]];
 const [offset,degree]=rhythm[beat];
 if(!ending||beat===0)tone(bassPitch(root,degree),t+sp*offset,sp*(offset===0?.74:.44),beat===0?.103:.083,'ebass',-.1);
 if(!ending){
   if(beat===0||beat===2)kitHit(t,.083,'kick');
   if(beat===1||beat===3)kitHit(t+.009,.049,'snare');
   percussion(t+.008,.010,'shaker');percussion(t+sp*.5,.006,'shaker');
   // Short chord stabs leave space for voice and lead; not a transcription of any song.
   if(beat===1||beat===3||beat===0&&bar%2===1){
    const shape=guitarVoicing(root,chord).slice(1);
    shape.forEach((n,i)=>tone(n,t+sp*.5+i*.012,sp*.32,.020,'electric',-.29+i*.06));
   }
 }else if(beat===0)guitarVoicing(root,chord).slice(1).forEach((n,i)=>tone(n,t+i*.015,sp*1.5,.026,'electric',-.22));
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
// Bossa Nova uses the approved nylon guitar only.
let guitarBus=null,nylon=null;
async function loadNylon(current){
 const m={first:48,last:84,slot:3,pad:.06,held:2.82,sampleRate:44100,velocity:73};
 const response=await fetch('/bgm/nylon/nylon_sprite.mp3?v=1.7');
 if(!response.ok)throw Error('Nylon guitar audio unavailable');
 const buf=await current.decodeAudioData(await response.arrayBuffer());
 if(buf.duration<(m.last-m.first)*m.slot+m.pad+m.held-.05)throw Error('Invalid nylon guitar audio');
 return {...m,buf};
}
function setupGuitarBus(){
 guitarBus=null;
 if(song.mode!=='bossa')return;
 const fresh=ctx.createGain(),eq=ctx.createBiquadFilter();
 fresh.gain.value=1;
 eq.type='peaking';eq.frequency.value=2800;eq.Q.value=.8;eq.gain.value=-3;
 fresh.connect(eq);eq.connect(trackBus);eq.connect(trackWet);
 guitarBus=fresh;
}
// Approximate integrated per-note RMS, including the original and new envelopes.
// Sample at ~3kHz over the note; no random numbers are consumed in the new path.
function noteEnergy(buf,offset,d,rel,attack){
 const a=buf.getChannelData(0),sr=buf.sampleRate,step=Math.max(1,Math.round(sr/3000)),start=Math.round(offset*sr),end=Math.min(a.length,start+Math.floor((d+rel)*sr));
 let sum=0,count=0;
 for(let i=start;i<end;i+=step){const t=(i-start)/sr,env=Math.min(1,t/attack,Math.max(0,(d+rel-t)/rel));sum+=(a[i]*env)**2;count++}
 return sum/Math.max(1,count);
}
function newGuitarNote(n,t,d,v,pan,oldBuffer){
 if(!nylon||!guitarBus)return;
 const k=Math.max(nylon.first,Math.min(nylon.last,n)),offset=(k-nylon.first)*nylon.slot+nylon.pad;
 const duration=Math.min(d,oldBuffer.duration-.19,nylon.held-.15),release=Math.min(.13,oldBuffer.duration-duration-.01),attack=Math.min(.009,duration*.3);
 const oldEnergy=noteEnergy(oldBuffer,0,duration,release,attack);
 const newEnergy=noteEnergy(nylon.buf,offset,duration,release,.002);
 // The 2.8-kHz EQ is below unity; leave a modest 0.4 dB allowance for it.
 const matching=Math.min(250,Math.sqrt(oldEnergy/Math.max(newEnergy,1e-12))*1.047);
 const level=v*1.04*matching;
 const src=ctx.createBufferSource(),g=ctx.createGain();
 src.buffer=nylon.buf;src.playbackRate.value=2**((n-k)/12);
 const clean=wire(src,g,t,duration+release,level,pan,guitarBus);
 g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.002);g.gain.setValueAtTime(level,t+duration);g.gain.linearRampToValueAtTime(0,t+duration+release);
 src.onended=clean;src.start(t,offset);src.stop(t+duration+release+.005);
}
function tone(n,t,d,v,kind='piano',pan=0,newTime=null){
 if(!playing||!Number.isFinite(n))return;
 t=Math.max(ctx.currentTime+.003,t+(rand()-.5)*(kind==='guitar'?.012:.024));d=Math.max(.09,d);v*=.83+rand()*.34;
 if(kind==='piano'&&pianoData){measuredPiano(n,t,d,v,pan);return}
 if(kind!=='piano'){
  const src=ctx.createBufferSource(),g=ctx.createGain(),isPad=kind==='pad',isVibes=kind==='vibes';
  src.buffer=(kind==='electric'||kind==='ebass'?electricBuffer:instrumentBuffer)(n,kind,Math.floor(rand()*3));
  // A single pitch has a natural resonant decay; release is a separate finger/pedal action.
  const gain=v*((kind==='bass'||kind==='ebass')?.88:(kind==='guitar'||kind==='electric')?1.04:isVibes?1.05:.75);
  const duration=Math.min(d,src.buffer.duration-.19),release=Math.min(isPad?.55:isVibes?.25:(kind==='bass'||kind==='ebass')?.15:.13,src.buffer.duration-duration-.01);
  // Retain the old model buffer solely as a level reference and to preserve
  // the original random-number sequence. Do not connect or start it in Bossa.
  if(kind==='guitar'&&song?.mode==='bossa'&&guitarBus){
   newGuitarNote(n,newTime===null?t:Math.max(ctx.currentTime+.003,newTime),d,v,pan,src.buffer);return;
  }
  const clean=wire(src,g,t,duration+release,gain,pan);
  g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+Math.min(.009,duration*.3));g.gain.setValueAtTime(gain,t+duration);g.gain.linearRampToValueAtTime(0,t+duration+release);
  src.onended=clean;src.start(t);src.stop(t+duration+release+.005);return;
 }
 const partials=[[1,1],[2,.38],[3,.23],[4,.13],[5,.09],[6,.05]];
 for(const [p,w] of partials){const f=hz(n)*p*Math.sqrt(1+.00012*p*p)/Math.sqrt(1+.00012);if(f>ctx.sampleRate*.45)continue;
 const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*(1+(rand()-.5)*.0008);const decay=Math.max(.07,d/(1+.19*(p-1)));const clean=wire(o,g,t,decay,v*w,pan);o.onended=clean;o.start(t);o.stop(t+decay+.025)}
}
function percussion(t,v,kind='brush'){
 const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=noise;
 f.type=kind==='rim'?'bandpass':'highpass';f.frequency.value=kind==='rim'?1550:kind==='shaker'?5700:3400;f.Q.value=kind==='rim'?2.5:.65;
 const duration=kind==='rim'?.055:kind==='shaker'?.085:.12;
 src.connect(f).connect(g).connect(trackBus);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+ (kind==='shaker'?.012:.003));g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 src.onended=()=>{src.disconnect();f.disconnect();g.disconnect()};src.start(t,rand()*.025);src.stop(t+duration);
}
function brush(t,v){percussion(t,v)}
// Compact chord shapes: guide tones stay in the middle register, bass is separate.
function guitarVoicing(root,chord){
 const pcs=[chord[1],chord[3],chord[2],chord[0]].map(x=>(root+x)%12);
 return pcs.map((pc,i)=>{let n=(i===0?52:i===1?55:i===2?58:62);while(n%12!==pc)n++;return n}).sort((a,b)=>a-b);
}
function guitarLead(n){while(n>79)n-=12;return n}
function bassPitch(root,interval=0){let n=root-12+interval;while(n>49)n-=12;while(n<36)n+=12;return n}
function bossaComp(root,chord,t,sp,beat,bar,ending){
 const shape=guitarVoicing(root,chord);
 // Two-bar variation: bass on 1 and 3, short syncopated upper-string strokes.
 if(beat===0||beat===2){const n=bassPitch(root,beat===2?7:0);tone(n,t,sp*1.5,beat===0?.095:.070,'bass',-.13)}
 if(ending){if(beat===0)shape.forEach((n,i)=>tone(n,t+i*.018,sp*2,.030,'guitar',-.20,t+i*.006));return}
 const pattern=bar%2===0?[[0],[.5],[.5],[.5]]:[[.5],[.5],[0],[.5]];
 for(const offset of pattern[beat]){
  const notes=offset===0?shape:shape.slice().reverse();
  const base=t+sp*offset+.008,interval=.011+rand()*.007,accent=(beat===0||beat===2)?1:.78;
  notes.forEach((n,i)=>tone(n,base+i*interval,sp*(offset===0?.79:.47),.039*accent*(1-i*.085),'guitar',-.23+i*.05,base+shape.indexOf(n)*.006));
 }
 percussion(t+.008,beat%2===0?.009:.012,'shaker');
 percussion(t+sp*.5,.006,'shaker');
 if(beat===1||beat===3)percussion(t+.014,.012,'rim');
}
function startSong(at=ctx.currentTime+.04){
 const previous=trackBus,oldWet=trackWet;
 if(previous){previous.gain.cancelScheduledValues(at);previous.gain.setValueAtTime(previous.gain.value,at);previous.gain.linearRampToValueAtTime(0,at+2.2);if(oldWet){oldWet.gain.cancelScheduledValues(at);oldWet.gain.setTargetAtTime(0,at,.7)}const oldContext=ctx;setTimeout(()=>{try{previous.disconnect();oldWet?.disconnect()}catch{}},Math.max(0,(at-oldContext.currentTime+4)*1000))}
 trackBus=ctx.createGain();trackBus.gain.setValueAtTime(0,at);trackBus.gain.linearRampToValueAtTime(1,at+1.8);trackBus.connect(master);
 trackWet=ctx.createGain();trackWet.gain.value=.11;trackWet.connect(wet);
 song=createSong(song,$('style').value);trackWet.gain.value=(song.mode==='bossa'||song.mode==='daily'||song.mode==='groove')?.064:song.mode==='ambient'?.15:.11;setupGuitarBus();track++;bar=0;beat=0;skip=false;$('tempo').value=song.bpm;$('tempo').oninput();
 if(vocalPlayer)vocalPlayer.begin(song,trackBus,wet);else updateVoice({unavailable:!!$('vocalMode')&&$('vocalMode').value!=='off',stopped:!song.vocal});
 $('track').textContent=tr('曲 ','Track ')+track+' · '+song.title+' · '+styles[song.mode].name+' · '+noteNames[song.key%12]+(song.isMinor?' minor':' major');
}
function voicing(root,chord,mode){const third=chord[1],seventh=chord[3];let notes=[root+12+third,root+12+seventh,root+24+chord[2]];if(mode==='ambient')notes.push(root+24);return notes.map(n=>{while(n>78)n-=12;while(n<53)n+=12;return n}).sort((a,b)=>a-b)}
function tick(){if(!playing)return;if(next<ctx.currentTime-.3)next=ctx.currentTime+.05;
 while(next<ctx.currentTime+.24){
  if(beat===0&&(skip||bar>=song.bars))startSong(next);
  const t=next,sp=60/Number($('tempo').value),mode=song.mode,ending=bar>=song.bars-2,intro=bar<2,bridge=bar>=song.bars*.42&&bar<song.bars*.63,prog=bridge?song.bridge:song.prog;
  let c=ending?[0,song.isMinor?'min':'maj']:prog[bar%prog.length],root=song.key+c[0],chord=types[c[1]],lead=song.lead;
  vocalPlayer?.frame({bar,beat,time:t,sp});
  if(beat===0){$('count').textContent=(bar+1)+' / '+song.bars+tr(' 小節',' bars');$('harmony').textContent=tr('コード：','Chord: ')+noteNames[root%12]+suffix[c[1]];
   if(mode!=='bossa'&&mode!=='daily'&&mode!=='groove')for(const [i,n] of voicing(root,chord,mode).entries())tone(n,t+i*.035,sp*(mode==='ambient'?3.5:mode==='piano'?1.4:1.5),mode==='piano'?.018:.024,mode==='ambient'?'pad':mode==='bossa'?'guitar':'piano',-.18);
  }
  if(mode==='groove'){grooveComp(root,chord,t,sp,beat,bar,ending)}else if(mode==='daily'){
   if(beat===0||beat===2)tone(bassPitch(root,beat===2?7:0),t,sp*1.3,.072,'bass',-.12);
   if(!ending||beat===0){const shape=guitarVoicing(root,chord);if(beat%2===0)tone(shape[0],t+sp*.07,sp*.72,.030,'guitar',-.24);for(let i=1;i<shape.length;i++)tone(shape[i],t+sp*.50+i*.015,sp*.48,.026,'guitar',-.24+i*.045)}
   if(!ending){percussion(t+.01,.006,'shaker');if(beat%2===1)percussion(t+.014,.012,'rim')}
  }else if(mode==='bossa'){bossaComp(root,chord,t,sp,beat,bar,ending)}else if(mode==='piano'&&beat===0){tone(root,t,sp*1.1,.027,'piano',-.14)}else if(mode!=='ambient'&&mode!=='piano'&&(mode==='jazz'||beat===0||beat===2)){tone(bassPitch(root,beat===0?0:pick([0,7,12])),t,sp*.86,.10,'bass',-.12)}
  if(!ending&&mode==='jazz'){if(beat===1||beat===3)brush(t+.015,.016);if(rand()<.75)brush(t+sp*.66,.007);if(beat===2)for(const [i,n] of voicing(root,chord,mode).entries())tone(n,t+sp*.12+i*.012,sp*.62,.020,'piano',-.25)}
  if((mode==='piano'&&beat===2&&!ending)||mode==='waltz')tone(root+12+chord[beat%4],t+sp*.33,sp*.64,.020,'piano',-.2);
  let m=song.motif[(bar%4)*song.beats+beat],degree=(m.degree+(bridge?1:0))%4;
  if(!intro&&!ending&&!vocalPlayer?.hasVocal(bar)&&m.on&&(mode!=='ambient'||beat%2===0))tone((lead==='guitar'||lead==='electric')?guitarLead(root+12+chord[degree]+m.oct):root+12+chord[degree]+m.oct,t+sp*(m.off?.48:.04),sp*(mode==='ambient'?2.3:mode==='piano'?.85:.75),mode==='piano'?.052:mode==='bossa'?.043:mode==='daily'?.045:mode==='groove'?.053:mode==='ambient'?.038:.055,lead,.20);
  if(ending&&bar===song.bars-1&&beat===0)tone(root+24,t,sp*song.beats*.85,.08,lead,.24);
  beat++;if(beat===song.beats){beat=0;bar++}next+=sp;
 }}
$('tempo').oninput=event=>{$('bpm').textContent=$('tempo').value+' BPM';if(event&&playing)vocalPlayer?.tempoChanged()};
$('volume').oninput=()=>{$('vol').textContent=$('volume').value+'%';if(playing)master.gain.setTargetAtTime(Number($('volume').value)/100*.72,ctx.currentTime,.08)};
$('style').onchange=()=>{if(playing)skip=true};

$('nextSong').onclick=()=>{if(playing)skip=true};
function updateVoice(info={}){
 const label=$('currentVoice');if(!label)return;
 const mode=$('vocalMode')?.value||'off',preset=window.AutoBGMVocals?.PRESETS.find(p=>p.id===(info.preset||(mode!=='auto'&&mode!=='off'?mode:null)));
 label.textContent=mode==='off'?tr('歌声なし','Instrumental only'):info.loading?tr('歌声を準備中…','Preparing voices…'):info.unavailable||info.error?tr('歌声を利用できません（伴奏のみ）','Voice unavailable — playing instruments'):preset?tr('歌声：','Voice: ')+tr(preset.ja,preset.en):tr('歌声：曲ごとに変更','Voice: changes each track');
 label.dataset.preset=preset?.id||(mode==='off'?'off':'auto');
 if(info.phrases!==undefined)label.dataset.phrases=String(info.phrases);
 if(info.late!==undefined)label.dataset.late=String(info.late);
}
async function ensureVoices(current,generation){
 if(!window.AutoBGMVocals){updateVoice({unavailable:true});return null;}
 if(!vocalPlayer){vocalPlayer=new window.AutoBGMVocals.Player({context:current,onStatus:updateVoice});vocalPlayer.setVolume(Number($('vocalVolume')?.value||65)/100)}
 const player=vocalPlayer;updateVoice({loading:true});
 try{await player.load();if(generation!==playbackGeneration||ctx!==current){player.stop();return null}return player;}
 catch(error){if(generation!==playbackGeneration||ctx!==current)return null;player.stop();if(vocalPlayer===player)vocalPlayer=null;updateVoice({unavailable:true});return null;}
}
$('vocalMode')?.addEventListener('change',async()=>{
 if($('vocalMode').value==='off'){if(song)song.vocal=null;vocalPlayer?.disable();updateVoice();return;}
 if(playing){const current=ctx,generation=playbackGeneration;await ensureVoices(current,generation);if(playing&&ctx===current&&$('vocalMode').value!=='off')skip=true;}else updateVoice({stopped:true});
});
$('vocalVolume')?.addEventListener('input',()=>{if($('vocalVol'))$('vocalVol').textContent=$('vocalVolume').value+'%';vocalPlayer?.setVolume(Number($('vocalVolume').value)/100)});
updateVoice({stopped:true});

let playbackGeneration=0;
function stopPlayback(){
 playbackGeneration++;playing=false;starting=false;clearInterval(timer);timer=null;
 const old=ctx;ctx=null;
 // Silence the output synchronously: lifecycle events may freeze timers immediately.
 try{if(master&&old){master.gain.cancelScheduledValues(old.currentTime);master.gain.setValueAtTime(0,old.currentTime);master.disconnect()}}catch{}
 vocalPlayer?.stop();vocalPlayer=null;updateVoice({stopped:true});
 if(old&&old.state!=='closed')old.close().catch(()=>{});
 master=null;trackBus=null;trackWet=null;wet=null;rev=null;noise=null;guitarBus=null;nylon=null;cache.clear();
 document.body.classList.remove('on');$('status').textContent=tr('停止中','Stopped');$('play').textContent=tr('▶ 再生する','▶ Play');$('play').disabled=false;$('nextSong').disabled=true;
}
$('play').onclick=async()=>{
 if(playing||starting){stopPlayback();return}
 const generation=++playbackGeneration;starting=true;const button=$('play');button.disabled=true;
 try{
  const current=new(window.AudioContext||window.webkitAudioContext)();ctx=current;
  await current.resume();if(generation!==playbackGeneration)return;
  await loadPiano();const loadedNylon=await loadNylon(current);if(generation!==playbackGeneration||ctx!==current||current.state==='closed')return;nylon=loadedNylon;
  if($('vocalMode')&&$('vocalMode').value!=='off')await ensureVoices(current,generation);
  if(generation!==playbackGeneration||ctx!==current||current.state==='closed')return;
  cache.clear();master=ctx.createGain();master.gain.value=Number($('volume').value)/100*.72;const comp=ctx.createDynamicsCompressor();comp.threshold.value=-20;comp.knee.value=18;comp.ratio.value=2.5;comp.attack.value=.025;comp.release.value=.25;master.connect(comp).connect(ctx.destination);
 wet=ctx.createGain();wet.gain.value=.68;rev=ctx.createConvolver();const ir=ctx.createBuffer(2,Math.ceil(ctx.sampleRate*1.35),ctx.sampleRate);for(let ch=0;ch<2;ch++){const a=ir.getChannelData(ch),sr=ctx.sampleRate;let low=0;for(let i=Math.floor(sr*.027);i<a.length;i++){low+=.17*((rand()*2-1)-low);a[i]=low*Math.exp(-6.91*i/(sr*1.05))*.4}for(const [ms,v] of [[12,.32],[23,.24],[39,.16],[57,.10]])a[Math.round(sr*(ms+(ch?3:0))/1000)]+=v}rev.buffer=ir;const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=180;wet.connect(rev).connect(hp).connect(master);
 noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.18),ctx.sampleRate);const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rand()*2-1;
 song=null;trackBus=null;trackWet=null;track=0;playing=true;next=ctx.currentTime+.27;startSong(next);timer=setInterval(tick,35);tick();document.body.classList.add('on');button.textContent=tr('■ 停止する','■ Stop');$('status').textContent=tr('● リアルタイム作曲中','● Composing in real time');$('nextSong').disabled=false;

 }catch(e){
  if(generation!==playbackGeneration)return;
  stopPlayback();$('status').textContent=tr('再生エラー：','Playback error: ')+e.message;
 }finally{if(generation===playbackGeneration){starting=false;button.disabled=false}}
};
document.addEventListener('auto-bgm-stop',stopPlayback);
window.addEventListener('pagehide',stopPlayback);
window.addEventListener('beforeunload',stopPlayback);
document.addEventListener('visibilitychange',()=>{if(playing&&!document.hidden&&next<ctx.currentTime-.3)next=ctx.currentTime+.1});

