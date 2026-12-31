/* Original small TD-PSOLA renderer. Input phonemes are CC0, not song excerpts. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AutoBGMVocalDSP=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function random(seed){let state=seed>>>0||1;return()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return(state>>>0)/4294967296;};}
function decodeWav(bytes){
 const v=new DataView(bytes);let format,channels,rate,bits,offset,length;
 if(v.byteLength<44||v.getUint32(0,false)!==0x52494646||v.getUint32(8,false)!==0x57415645)throw Error('Invalid vocal WAV');
 for(let p=12;p+8<=v.byteLength;){const id=v.getUint32(p,false),n=v.getUint32(p+4,true);if(p+8+n>v.byteLength)throw Error('Truncated vocal WAV');
  if(id===0x666d7420){format=v.getUint16(p+8,true);channels=v.getUint16(p+10,true);rate=v.getUint32(p+12,true);bits=v.getUint16(p+22,true)}
  if(id===0x64617461){offset=p+8;length=n}p+=8+n+(n&1);
 }
 if(format!==1||channels!==1||bits!==16||!offset||!rate)throw Error('Unsupported vocal WAV');
 const data=new Float32Array(length/2);for(let i=0;i<data.length;i++)data[i]=v.getInt16(offset+2*i,true)/32768;
 return{data,rate};
}
function frequency(time,notes,depth){
 let midi=notes[0][1];for(let i=1;i<notes.length;i++){
  const glide=.075+.006*Math.abs(notes[i][1]-notes[i-1][1]);let x=Math.max(0,Math.min(1,(time-notes[i][0])/glide));x=x*x*(3-2*x);midi+=(notes[i][1]-notes[i-1][1])*x;
 }
 const onset=Math.max(0,Math.min(1,(time-.18)/.35));
 midi+=depth*(10+5*Math.sin(2*Math.PI*.39*time))*Math.sin(2*Math.PI*5.03*time+.3)/100*onset+.018*Math.sin(2*Math.PI*1.23*time);
 return 440*2**((midi-69)/12);
}
function psola(asset,notes,duration,length,rate,formant,depth){
 const output=new Float32Array(length),weights=new Float32Array(length),x=asset.data,marks=asset.marks;
 if(!x||marks.length<4)throw Error('Vocal asset unavailable');
 let pulse=.025*rate,index=1;
 while(pulse<length){
  const position=marks[1]+Math.min(1,pulse/(duration*rate))*(marks[marks.length-2]-marks[1]);
  while(index<marks.length-2&&marks[index]<position)index++;
  const center=marks[index],period=(marks[index+1]-marks[index-1])/2,half=Math.max(2,Math.round(period/formant)),out=Math.round(pulse);
  for(let d=-half;d<=half;d++){
   const at=out+d;if(at<0||at>=length)continue;
   const pos=Math.max(0,Math.min(x.length-1.001,center+d*formant)),a=Math.floor(pos),fraction=pos-a;
   const value=x[a]*(1-fraction)+x[a+1]*fraction,window=.5+.5*Math.cos(Math.PI*d/half);
   output[at]+=value*window;weights[at]+=window;
  }
  pulse+=rate/frequency(Math.min(duration,pulse/rate),notes,depth);
 }
 for(let i=0;i<length;i++)output[i]/=Math.max(.15,weights[i]);
 return output;
}
function single(bank,preset,notes,duration,seed){
 const rate=bank.sampleRate,length=Math.ceil((duration+.16)*rate),parts={};
 for(const phoneme of Object.keys(preset.vowels))parts[phoneme]=psola(bank.assets[preset.source+'/'+phoneme],notes,duration,length,rate,preset.formant,preset.vibrato);
 const entries=Object.entries(preset.vowels);
 const output=new Float32Array(length),rng=random(seed);let previous=0,dc=0,breathLow=0,breathSlow=0;
 const dcA=Math.exp(-2*Math.PI*60/rate);let sum=0,peak=0;
 for(let i=0;i<length;i++){
  const t=i/rate,opening=Math.max(0,Math.min(1,(t-.16)/.32))*Math.max(0,Math.min(1,(duration-t)/.30));
  let body=0;for(const [phoneme,amount]of entries)body+=parts[phoneme][i]*amount;
  let value=parts.m[i]*(1-opening)+body*opening;
  if(preset.breath){const n=rng()*2-1;breathLow+=.65*(n-breathLow);breathSlow+=.12*(n-breathSlow);value+=(breathLow-breathSlow)*preset.breath*.24;}
  let envelope=Math.min(1,t/.14)*Math.max(0,Math.min(1,(duration+.12-t)/.30));
  envelope*=.94+.06*Math.sin(Math.PI*Math.min(1,t/duration));envelope*=1+.035*Math.sin(2*Math.PI*2.1*t+(seed%11)*.4);
  dc=dcA*(dc+value-previous);previous=value;value=dc*envelope;
  if(!Number.isFinite(value))throw Error('Non-finite vocal signal');output[i]=value;sum+=value*value;peak=Math.max(peak,Math.abs(value));
 }
 const rms=Math.sqrt(sum/length),gain=Math.min(.14/Math.max(1e-7,rms),.72/Math.max(1e-7,peak));
 for(let i=0;i<length;i++)output[i]*=gain;
 return output;
}
function render(bank,request){
 const preset=bank.presets.find(p=>p.id===request.preset);
 if(!preset||!(request.duration>.1&&request.duration<=24)||!request.notes?.length)throw Error('Invalid vocal phrase');
 if(request.notes.some(n=>n[0]<0||n[0]>request.duration||!Number.isFinite(n[1])||n[1]<36||n[1]>84))throw Error('Invalid vocal note');
 if(preset.id!=='duet')return single(bank,preset,request.notes,request.duration,request.seed);
 const top=single(bank,bank.presets.find(p=>p.id==='clear'),request.notes,request.duration,request.seed);
 const bottom=single(bank,bank.presets.find(p=>p.id==='warm'),request.notes.map(([t,n])=>[t,n-12]),request.duration,request.seed+17);
 const delay=Math.round(.017*bank.sampleRate);for(let i=0;i<top.length;i++)top[i]=.8*top[i]+(i>=delay?.58*bottom[i-delay]:0);
 let peak=0;for(const x of top)peak=Math.max(peak,Math.abs(x));if(peak>.82)for(let i=0;i<top.length;i++)top[i]*=.82/peak;
 return top;
}
return{render,decodeWav,frequency,random};
});
