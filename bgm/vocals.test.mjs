import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import crypto from 'node:crypto';
const require=createRequire(import.meta.url);
const vocals=require('./vocals.js'),dsp=require('./vocal-dsp.js');
const bank=JSON.parse(fs.readFileSync(new URL('./voices/bank.json',import.meta.url)));
for(const asset of Object.values(bank.assets)){
 const bytes=fs.readFileSync(new URL('./voices/'+asset.file,import.meta.url));
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),asset.sha256);
 const audio=dsp.decodeWav(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 assert.equal(audio.rate,bank.sampleRate);asset.data=audio.data;
}
function song(mode='bossa',key=51,minor=false){return{mode,key,isMinor:minor,title:'Independent test '+key,bpm:108,bars:112,beats:mode==='waltz'?3:4,
 prog:minor?[[0,'min'],[8,'maj'],[5,'min'],[7,'dom']]:[[0,'maj'],[9,'min'],[2,'min'],[7,'dom']],
 bridge:[[2,'min'],[7,'dom'],[0,'maj'],[0,'six']],motif:Array.from({length:16},(_,i)=>({degree:i%4}))};}

test('Auto changes voice on every track in every supported mood',()=>{
 for(const mode of ['jazz','piano','ambient','bossa','daily','groove','waltz']){
  let previous=null;const rng=dsp.random(1234);
  for(let i=0;i<300;i++){const next=vocals.choose(mode,previous,rng);assert.notEqual(next,previous);assert.ok(vocals.PRESETS.some(p=>p.id===next));previous=next;}
 }
});
test('new phrases follow major/minor harmony, vocal range, tempo, bridge and triple metre',()=>{
 for(const mode of ['bossa','waltz','ambient'])for(let key=48;key<60;key++)for(const minor of [false,true])for(const preset of vocals.PRESETS)for(const bpm of [48,76,108,120]){
  const s=song(mode,key,minor),sp=60/bpm;
  for(const bar of [2,4,10,50,68]){
   const phrase=vocals.compose(s,preset.id,bar,sp);if(!phrase)continue;
   assert.ok(Math.abs(phrase.duration-(2*s.beats*sp-.26))<1e-9);
   for(const [t,n]of phrase.notes){
    assert.ok(t>=0&&t<phrase.duration);assert.ok(n>=preset.range[0]&&n<=preset.range[1]);
    const h=vocals.harmony(s,bar+Math.floor(t/sp/s.beats+1e-9));assert.ok(h.chord.some(d=>(h.root+d)%12===n%12));
   }
  }
 }
});
test('all six voices render finite, bounded, non-silent audio for newly composed notes',()=>{
 for(const preset of vocals.PRESETS){
  const request=vocals.compose(song('bossa',56,true),preset.id,2,60/108);
  const pcm=dsp.render(bank,request);assert.equal(pcm.length,Math.ceil((request.duration+.16)*bank.sampleRate));
  let sum=0,peak=0;for(const x of pcm){assert.ok(Number.isFinite(x));sum+=x*x;peak=Math.max(peak,Math.abs(x));}
  assert.ok(peak>.05&&peak<=.821,preset.id+' peak');assert.ok(Math.sqrt(sum/pcm.length)>.045,preset.id+' energy');
 }
});
test('invalid or truncated vocal assets and out-of-range phrases are rejected',()=>{
 assert.throws(()=>dsp.decodeWav(new ArrayBuffer(10)),/Invalid/);
 assert.throws(()=>dsp.render(bank,{preset:'clear',duration:999,notes:[[0,60]]}),/Invalid/);
 assert.throws(()=>dsp.render(bank,{preset:'clear',duration:2,notes:[[0,100]]}),/Invalid/);
});

class Param{value=0;setValueAtTime(v){this.value=v}setTargetAtTime(v){this.value=v}linearRampToValueAtTime(v){this.value=v}exponentialRampToValueAtTime(v){this.value=v}cancelScheduledValues(){}}
class AudioNode{Q=new Param();playbackRate=new Param();gain=new Param();pan=new Param();frequency=new Param();threshold=new Param();knee=new Param();ratio=new Param();attack=new Param();release=new Param();
 connect(other){return other}disconnect(){this.disconnected=true}start(time){this.started=time}stop(time){this.stopped=time}}
class Context{
 currentTime=0;state='running';sampleRate=1000;destination=new AudioNode();sources=[];
 resume(){return Promise.resolve()}close(){this.state='closed';return Promise.resolve()}
 createGain(){return new AudioNode()}createStereoPanner(){return new AudioNode()}createDynamicsCompressor(){return new AudioNode()}createConvolver(){return new AudioNode()}createBiquadFilter(){return new AudioNode()}createOscillator(){return new AudioNode()}
 createBufferSource(){const n=new AudioNode();this.sources.push(n);return n}
 createBuffer(channels,length,rate=this.sampleRate){const a=new Float32Array(length);return{sampleRate:rate,duration:length/rate,getChannelData:()=>a}}
 decodeAudioData(){const a=new Float32Array(111000);return Promise.resolve({sampleRate:1000,duration:111,getChannelData:()=>a})}
}
class Worker{
 messages=[];postMessage(message){this.messages.push(message);if(message.type==='init')queueMicrotask(()=>this.onmessage({data:{type:'ready',sampleRate:24000}}))}
 terminate(){this.terminated=true}
}
test('stale phrases after track/tempo changes and after Stop never start audio',async()=>{
 const context=new Context(),worker=new Worker();context.sampleRate=24000;
 const player=new vocals.Player({context,workerFactory:()=>worker});await player.load();
 const s={...song(),vocal:'clear'};player.begin(s,new AudioNode(),new AudioNode());player.frame({bar:0,beat:0,time:.27,sp:60/108});
 const old=worker.messages.find(m=>m.type==='render');assert.ok(old);
 player.tempoChanged();player.receive({type:'phrase',id:old.id,generation:old.generation,sampleRate:24000,pcm:new Float32Array(2400)});
 assert.equal(context.sources.length,0);
 player.frame({bar:1,beat:1,time:1,sp:60/90});const current=worker.messages.filter(m=>m.type==='render').at(-1);
 assert.ok(current.generation>old.generation);player.receive({type:'phrase',id:current.id,generation:current.generation,sampleRate:24000,pcm:new Float32Array(2400)});
 assert.equal(context.sources.length,1);const source=context.sources[0];
 player.stop();assert.ok(source.disconnected);assert.ok(worker.terminated);
 player.receive({type:'phrase',id:current.id,generation:current.generation,sampleRate:24000,pcm:new Float32Array(2400)});assert.equal(context.sources.length,1);
});
test('Stop while the voice bank loads rejects the obsolete start and terminates its worker',async()=>{
 const worker={postMessage(){},terminate(){this.terminated=true}},player=new vocals.Player({context:new Context(),workerFactory:()=>worker});
 const pending=assert.rejects(player.load(),/cancelled/);player.stop();await pending;assert.equal(worker.terminated,true);
});

const engine=fs.readFileSync(new URL('./engine.js',import.meta.url),'utf8');
function engineFixture({voiceFailure=false,withVocalControls=true,deferVoices=false}={}){
 const values={style:'bossa',tempo:'108',volume:'40',vocalMode:'auto',vocalVolume:'65'},fields=new Map(),listeners=new Map(),contexts=[],players=[];
 const field=id=>{if(!withVocalControls&&['vocalMode','vocalVolume','vocalVol','currentVoice'].includes(id))return null;
  if(!fields.has(id))fields.set(id,{value:values[id]||'',textContent:'',dataset:{},disabled:false,style:{setProperty(){}},append(){},addEventListener(type,fn){this[type]=fn}});return fields.get(id)};
 const events=()=>({addEventListener(type,fn){listeners.set(type,fn)}});
 const document={...events(),documentElement:{lang:'en'},getElementById:field,createElement:()=>({style:{setProperty(){}}}),body:{classList:{add(){},remove(){}}}};
 class TestContext extends Context{constructor(){super();contexts.push(this)}}
 let signalVoices,rejectVoices;const voicesRequested=new Promise(resolve=>signalVoices=resolve);
 class TestPlayer{constructor(){players.push(this)}setVolume(){}async load(){signalVoices();if(voiceFailure)throw Error('Unavailable');if(deferVoices)await new Promise((resolve,reject)=>rejectVoices=reject)}begin(s){this.song=s}frame(){}hasVocal(){return false}stop(){this.stopped=true;rejectVoices?.(Error('Cancelled'))}disable(){}tempoChanged(){}}
 const window={...events(),AudioContext:TestContext,AutoBGMVocals:{...vocals,Player:TestPlayer}};
 const piano={notes:[60],velocities:[1,2,3],num_harmonics:[1,1,1],harmonics_freq:[6900,6900,6900],harmonics_mags:[[120,100],[120,100],[120,100]],sample_times_ms:[0,100]};
 const sandbox=vm.createContext({window,document,Math,fetch:async path=>({ok:true,json:async()=>piano,arrayBuffer:async()=>new ArrayBuffer(1)}),setTimeout:()=>0,clearTimeout(){},setInterval:()=>1,clearInterval(){},console});
 vm.runInContext(engine+`;globalThis.qa={snapshot:()=>({song,playing,track}),boundary:(natural)=>{bar=natural?song.bars:bar+1;beat=0;next=ctx.currentTime+.02;tick()}};`,sandbox);
 return{field,qa:sandbox.qa,contexts,players,listeners,voicesRequested};
}
test('the actual engine changes song and voice at natural and Next-track boundaries',async()=>{
 const f=engineFixture();await f.field('play').onclick();let previous=f.qa.snapshot();assert.equal(previous.playing,true,f.field('status').textContent);assert.ok(previous.song.vocal);
 for(const natural of [true,false,true,false]){
  if(!natural)f.field('nextSong').onclick();f.qa.boundary(natural);const next=f.qa.snapshot();
  assert.equal(next.track,previous.track+1);assert.notEqual(next.song.title,previous.song.title);assert.notEqual(next.song.key,previous.song.key);assert.notEqual(next.song.vocal,previous.song.vocal);previous=next;
 }
 f.field('vocalMode').value='off';await f.field('vocalMode').change();assert.equal(f.qa.snapshot().song.vocal,null);assert.equal(f.qa.snapshot().playing,true);
 f.field('play').onclick();assert.equal(f.contexts[0].state,'closed');assert.equal(f.players[0].stopped,true);
});
test('voice failure, and embedding without vocal controls, retain instrumental playback',async()=>{
 for(const options of [{voiceFailure:true},{withVocalControls:false}]){
  const f=engineFixture(options);await f.field('play').onclick();assert.equal(f.qa.snapshot().playing,true,f.field('status').textContent);f.field('play').onclick();assert.equal(f.contexts[0].state,'closed');
 }
});
test('page exit during actual-engine voice loading cannot revive an obsolete start',async()=>{
 const f=engineFixture({deferVoices:true});const pending=f.field('play').onclick();await f.voicesRequested;
 f.listeners.get('auto-bgm-stop')();await pending;
 assert.equal(f.qa.snapshot().playing,false);assert.equal(f.contexts[0].state,'closed');assert.equal(f.players[0].stopped,true);assert.equal(f.contexts[0].sources.length,0);assert.equal(f.field('play').disabled,false);
});
