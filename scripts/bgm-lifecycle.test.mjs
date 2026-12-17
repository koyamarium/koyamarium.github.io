import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const engine=fs.readFileSync(new URL('../bgm/engine.js',import.meta.url),'utf8');
const piano={notes:[60],velocities:[1,2,3],num_harmonics:[1,1,1],harmonics_freq:[6900,6900,6900],harmonics_mags:[[120,100],[120,100],[120,100]],sample_times_ms:[0,100]};
function fixture({deferFetch=false,rejectResume=false}={}){
  const fields=new Map(),classes=new Set(),intervals=new Set(),contexts=[];
  const field=id=>{if(!fields.has(id))fields.set(id,{value:id==='style'?'piano':id==='volume'?'35':'66',textContent:'',disabled:false,style:{setProperty(){}},append(){}});return fields.get(id)};
  const events=()=>{const listeners=new Map();return{addEventListener(type,fn){if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn)},dispatchEvent(e){for(const fn of listeners.get(e.type)||[])fn(e)}}};
  const document={...events(),documentElement:{lang:'en'},getElementById:field,createElement:()=>field('dummy'),body:{classList:{add:c=>classes.add(c),remove:c=>classes.delete(c)}}};
  class Param{value=1;setValueAtTime(v){this.value=v}linearRampToValueAtTime(v){this.value=v}exponentialRampToValueAtTime(v){this.value=v}setTargetAtTime(v){this.value=v}cancelScheduledValues(){}}
  class Node{gain=new Param();pan=new Param();frequency=new Param();threshold=new Param();knee=new Param();ratio=new Param();attack=new Param();release=new Param();disconnections=0;connect(other){return other}disconnect(){this.disconnections++}start(){}stop(){}}
  class AudioContext{
    currentTime=0;sampleRate=1000;state='running';gains=[];closeCalls=0;destination=new Node();
    constructor(){contexts.push(this)}
    async resume(){if(rejectResume)throw Error('Playback blocked')}
    async close(){this.closeCalls++;this.state='closed'}
    createGain(){const n=new Node();this.gains.push(n);return n}
    createDynamicsCompressor(){return new Node()}createConvolver(){return new Node()}createBiquadFilter(){return new Node()}createOscillator(){return new Node()}createStereoPanner(){return new Node()}
    createBuffer(channels,length){return{getChannelData:()=>new Float32Array(length)}}
  }
  let releaseFetch,signalFetch;
  const fetched=new Promise(resolve=>signalFetch=resolve);
  const pendingFetch=new Promise(resolve=>releaseFetch=()=>resolve({ok:true,json:async()=>piano}));
  const window={...events(),AudioContext};
  const context=vm.createContext({document,window,Math,fetch:()=>{signalFetch();return deferFetch?pendingFetch:Promise.resolve({ok:true,json:async()=>piano})},setInterval(fn){const id={};intervals.add(id);return id},clearInterval:id=>intervals.delete(id),setTimeout(){return 0},console});
  vm.runInContext(engine,context);
  return{document,window,field,classes,intervals,contexts,fetched,releaseFetch};
}

test('leaving while piano data loads cancels the pending start',async()=>{
  const f=fixture({deferFetch:true});const pending=f.field('play').onclick();await f.fetched;
  f.document.dispatchEvent({type:'auto-bgm-stop'});
  assert.equal(f.contexts[0].state,'closed');assert.equal(f.field('play').disabled,false);
  f.releaseFetch();await pending;
  assert.equal(f.contexts[0].gains.length,0,'an obsolete start must never build an audible graph');
  assert.equal(f.classes.has('on'),false);assert.equal(f.intervals.size,0);
});

test('page exit silences the master immediately and releases the context and timer',async()=>{
  const f=fixture();await f.field('play').onclick();assert.equal(f.classes.has('on'),true);assert.equal(f.intervals.size,1);
  const master=f.contexts[0].gains[0];f.window.dispatchEvent({type:'pagehide'});
  assert.equal(master.gain.value,0);assert.equal(master.disconnections,1);assert.equal(f.contexts[0].state,'closed');
  assert.equal(f.classes.has('on'),false);assert.equal(f.intervals.size,0);assert.equal(f.field('nextSong').disabled,true);
  await f.field('play').onclick();assert.equal(f.classes.has('on'),true);assert.equal(f.contexts.length,2);
  f.document.dispatchEvent({type:'auto-bgm-stop'});assert.equal(f.contexts[1].state,'closed');
});

test('a rejected browser playback request leaves a usable stopped player',async()=>{
  const f=fixture({rejectResume:true});await f.field('play').onclick();
  assert.equal(f.classes.has('on'),false);assert.equal(f.contexts[0].state,'closed');assert.equal(f.intervals.size,0);
  assert.equal(f.field('play').disabled,false);assert.match(f.field('status').textContent,/Playback error/);
});
