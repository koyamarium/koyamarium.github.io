/* Bounded, cancellable vocal preparation queue; the audio clock stays on the main thread. */
'use strict';
importScripts('vocal-dsp.js?v=1.8');
let bank=null,generation=0,queue=[],busy=false;
async function init(url){
 const response=await fetch(url);if(!response.ok)throw Error('Voice bank unavailable');bank=await response.json();
 await Promise.all(Object.values(bank.assets).map(async asset=>{
  const r=await fetch(new URL(asset.file,url));if(!r.ok)throw Error('Vocal sample unavailable');
  const {data,rate}=AutoBGMVocalDSP.decodeWav(await r.arrayBuffer());if(rate!==bank.sampleRate)throw Error('Vocal sample rate mismatch');asset.data=data;
 }));
 postMessage({type:'ready',sampleRate:bank.sampleRate});
}
function drain(){
 if(busy||!queue.length||!bank)return;busy=true;const job=queue.shift();
 try{if(job.generation===generation){const pcm=AutoBGMVocalDSP.render(bank,job);postMessage({type:'phrase',id:job.id,generation:job.generation,sampleRate:bank.sampleRate,pcm},[pcm.buffer]);}}
 catch(error){postMessage({type:'error',id:job.id,generation:job.generation,message:error.message});}
 finally{busy=false;if(queue.length)setTimeout(drain,0);}
}
onmessage=event=>{
 const message=event.data;
 if(message.type==='init')init(message.url).catch(error=>postMessage({type:'error',fatal:true,message:error.message}));
 else if(message.type==='reset'){generation=message.generation;queue=[];}
 else if(message.type==='render'&&message.generation===generation){
  // Main thread prepares at most four bars ahead; keep a hard bound as well.
  if(queue.length>=8)queue.shift();queue.push(message);setTimeout(drain,0);
 }
};
