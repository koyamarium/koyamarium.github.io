/* Auto BGM wordless voices: original composition + CC0 phoneme TD-PSOLA. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AutoBGMVocals=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const PRESETS=[
 {id:'soft',ja:'柔らかいハミング',en:'Soft humming',range:[60,72]},
 {id:'clear',ja:'明るい母音',en:'Clear vowels',range:[60,72]},
 {id:'warm',ja:'落ち着いた中音',en:'Warm mid voice',range:[48,60]},
 {id:'deep',ja:'深い低音',en:'Deep voice',range:[48,60]},
 {id:'airy',ja:'息の混じる声',en:'Airy voice',range:[60,72]},
 {id:'duet',ja:'重ねた二声',en:'Octave duet',range:[60,72]}];
const CHORDS={maj:[0,4,7,11],min:[0,3,7,10],dom:[0,4,7,10],six:[0,4,7,9],min6:[0,3,7,9]};
const POOLS={piano:['soft','warm','airy'],ambient:['soft','airy','duet'],groove:['clear','warm','deep'],daily:['soft','clear','warm','airy'],waltz:['soft','clear','warm','duet']};
function choose(mode,previous,random=Math.random){const all=POOLS[mode]||PRESETS.map(p=>p.id),pool=all.filter(id=>id!==previous);return pool[Math.min(pool.length-1,Math.floor(random()*pool.length))];}
function hash(text){let value=2166136261;for(const c of text){value^=c.charCodeAt(0);value=Math.imul(value,16777619)}return value>>>0;}
function random(seed){let n=seed||1;return()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return(n>>>0)/4294967296;};}
function starts(song,bar){return bar>=2&&bar+2<=song.bars-2&&(song.mode==='ambient'?(bar-2)%8===0:[0,2].includes((bar-2)%6));}
function harmony(song,bar){const bridge=bar>=song.bars*.42&&bar<song.bars*.63,pool=bridge?song.bridge:song.prog,c=pool[bar%pool.length];return{root:song.key+c[0],chord:CHORDS[c[1]]};}
function compose(song,presetId,bar,sp){
 const preset=PRESETS.find(p=>p.id===presetId);if(!preset||!starts(song,bar))return null;
 const seed=hash(song.title+'|'+song.key+'|'+presetId+'|'+bar),rng=random(seed),beats=2*song.beats;
 const shapes=[[0,1.4,2.65,3.5,5,6.1],[0,1.65,2.8,3.65,4.5,5.6,6.5],[0,1.5,2.65,3.8,5.3,6.4]];
 const offsets=shapes[Math.floor(rng()*shapes.length)].map(x=>x*beats/8),notes=[];
 let previous=Math.round((preset.range[0]+preset.range[1])/2);
 for(let i=0;i<offsets.length;i++){
  const at=offsets[i],frame=harmony(song,bar+Math.floor(at/song.beats));
  const motif=song.motif?.[(bar*song.beats+i)%song.motif.length];
  const degree=(Number(motif?.degree??Math.floor(rng()*4)))%4;
  const pc=(frame.root+frame.chord[degree])%12,candidates=[];
  for(let n=preset.range[0];n<=preset.range[1];n++)if(n%12===pc)candidates.push(n);
  candidates.sort((a,b)=>Math.abs(a-previous)-Math.abs(b-previous));let note=candidates[0];
  if(note===undefined||Math.abs(note-previous)>5){
   const nearby=[];for(let n=preset.range[0];n<=preset.range[1];n++)if(frame.chord.some(d=>(frame.root+d)%12===n%12))nearby.push(n);
   nearby.sort((a,b)=>Math.abs(a-previous)-Math.abs(b-previous));note=nearby[Math.min(nearby.length-1,rng()<.22?1:0)];
  }
  notes.push([at*sp,note]);previous=note;
 }
 return{preset:presetId,notes,duration:beats*sp-.26,seed};
}
class Player{
 constructor({context,onStatus=()=>{},workerFactory,url='/bgm/vocal-worker.js?v=1.8',bankURL='/bgm/voices/bank.json?v=1.8'}){
  this.context=context;this.onStatus=onStatus;this.workerFactory=workerFactory||((url)=>new Worker(url));this.url=url;this.bankURL=bankURL;
  this.generation=0;this.requests=new Map();this.jobs=new Set();this.seen=new Set();this.serial=0;this.volume=.65;this.ready=false;this.disposed=false;this.phrases=0;this.late=0;
 }
 load(){
  if(this.promise)return this.promise;
  this.promise=new Promise((resolve,reject)=>{
   this.rejectLoad=reject;
   try{
    this.worker=this.workerFactory(this.url);
    this.worker.onmessage=event=>{const data=event.data;if(this.disposed)return;
     if(data.type==='ready'){clearTimeout(this.timeout);this.ready=true;this.rejectLoad=null;resolve();}
     else if(data.type==='phrase')this.receive(data);
     else if(data.type==='error'){
      if(data.fatal){clearTimeout(this.timeout);this.failed=true;reject(Error(data.message));}
      else if(data.generation===this.generation){this.requests.delete(data.id);this.onStatus({preset:this.preset,error:data.message});}
     }
    };
    this.worker.onerror=()=>{clearTimeout(this.timeout);this.failed=true;if(!this.ready)reject(Error('Voice worker unavailable'));this.disable();this.onStatus({error:'Voice worker unavailable'});};
    this.timeout=setTimeout(()=>{if(!this.ready){this.failed=true;this.worker?.terminate();reject(Error('Voice loading timed out'));}},20000);
    this.worker.postMessage({type:'init',url:new URL(this.bankURL,typeof location!=='undefined'?location.href:'http://localhost/').href});
   }catch(error){reject(error)}
  });return this.promise;
 }
 reset(){
  this.generation++;this.requests.clear();this.seen.clear();
  const t=this.context.currentTime;
  for(const job of this.jobs){
   job.stopping=true;
   try{job.gain.gain.cancelScheduledValues(t);job.gain.gain.setTargetAtTime(0,t,.012);job.source.stop(t+.06)}catch{}
  }
  this.worker?.postMessage({type:'reset',generation:this.generation});
 }
 begin(song,bus,wet){
  this.reset();this.song=song;this.bus=bus;this.wet=wet;this.sp=null;this.preset=song.vocal||null;this.active=!!this.preset&&this.ready&&!this.failed;
  this.phrases=0;this.late=0;this.onStatus({preset:this.preset,active:this.active,phrases:0,late:0});
 }
 disable(){this.active=false;this.reset();}
 tempoChanged(){this.reset();this.sp=null;}
 setVolume(value){this.volume=Math.max(0,Math.min(1,Number(value)||0));for(const job of this.jobs)if(!job.stopping)job.gain.gain.setTargetAtTime(this.level(),this.context.currentTime,.04);}
 level(){return this.volume*1.5*(this.song?.mode==='ambient'?.72:this.song?.mode==='piano'?.78:1);}
 hasVocal(bar){return this.active&&this.volume>0&&(starts(this.song,bar)||starts(this.song,bar-1));}
 frame({bar,beat,time,sp}){
  if(!this.active||this.disposed||this.context.state==='closed'||this.volume===0)return;
  if(this.sp!==null&&Math.abs(this.sp-sp)>1e-7)this.reset();this.sp=sp;
  for(let b=bar;b<=bar+3;b++){
   if(!starts(this.song,b)||this.seen.has(b))continue;
   const start=time+((b-bar)*this.song.beats-beat)*sp+.045;
   if(start<this.context.currentTime+.025)continue;
   const phrase=compose(this.song,this.preset,b,sp);if(!phrase)continue;
   const id=++this.serial;this.seen.add(b);this.requests.set(id,{start,generation:this.generation,bar:b});
   this.worker.postMessage({type:'render',id,generation:this.generation,...phrase});
  }
 }
 receive(data){
  const request=this.requests.get(data.id);if(!request||data.generation!==this.generation||!this.active||this.disposed)return;
  this.requests.delete(data.id);
  if(request.start<this.context.currentTime+.012){this.late++;this.onStatus({preset:this.preset,active:true,phrases:this.phrases,late:this.late});return;}
  const ctx=this.context;if(ctx.state==='closed')return;
  const buffer=ctx.createBuffer(1,data.pcm.length,data.sampleRate);buffer.getChannelData(0).set(data.pcm);
  const source=ctx.createBufferSource(),gain=ctx.createGain(),send=ctx.createGain();
  source.buffer=buffer;gain.gain.value=this.level();send.gain.value=.045;
  source.connect(gain);gain.connect(this.bus);gain.connect(send).connect(this.wet);
  const job={source,gain,send};this.jobs.add(job);
  source.onended=()=>{this.jobs.delete(job);try{source.disconnect();gain.disconnect();send.disconnect()}catch{}};
  source.start(request.start);this.phrases++;this.onStatus({preset:this.preset,active:true,phrases:this.phrases,late:this.late});
 }
 stop(){
  if(this.disposed)return;this.disable();this.disposed=true;this.ready=false;clearTimeout(this.timeout);
  this.rejectLoad?.(Error('Vocal start cancelled'));this.rejectLoad=null;this.worker?.terminate();this.worker=null;
  for(const job of this.jobs)try{job.source.disconnect();job.gain.disconnect();job.send.disconnect()}catch{}this.jobs.clear();
 }
}
return{PRESETS,choose,compose,starts,harmony,hash,Player};
});
