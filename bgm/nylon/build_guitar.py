"""Render per-key nylon guitar notes using the exact approved FluidSynth preset."""
from pathlib import Path
import ctypes as c
import numpy as np
from scipy.io import wavfile
import subprocess, json, base64
root=Path(__file__).resolve().parent
sr=44100
lib=c.CDLL('libfluidsynth.so.3')
def bind(name,args,result=c.c_int):
    f=getattr(lib,name);f.argtypes=args;f.restype=result;return f
p,i,s=c.c_void_p,c.c_int,c.c_char_p
settings=bind('new_fluid_settings',[],p)()
bind('fluid_settings_setnum',[p,s,c.c_double])(settings,b'synth.sample-rate',sr)
for effect in (b'synth.reverb.active',b'synth.chorus.active'):
    bind('fluid_settings_setint',[p,s,i])(settings,effect,0)
synth=bind('new_fluid_synth',[p],p)(settings)
sf=root/'TimGM6mb.sf2'
if not sf.exists(): sf=Path('/usr/share/sounds/sf2/TimGM6mb.sf2')
bank=bind('fluid_synth_sfload',[p,s,i])(synth,str(sf).encode(),1)
assert bank>=0
select=bind('fluid_synth_program_select',[p,i,i,i,i])
on=bind('fluid_synth_noteon',[p,i,i,i])
quiet=bind('fluid_synth_all_sounds_off',[p,i])
write=bind('fluid_synth_write_float',[p,i,p,i,i,p,i,i])
assert select(synth,0,bank,0,24)==0
# One independently generated held note per MIDI key. No musical phrase is embedded.
first,last=48,84
slot=3.0; pad=.06; held=2.82
frames=round(sr*slot); offset=round(sr*pad)
sprite=np.zeros(frames*(last-first+1),np.float32)
for n in range(first,last+1):
    quiet(synth,0);assert on(synth,0,n,73)==0
    out=np.zeros((round(sr*held),2),np.float32)
    assert write(synth,len(out),out.ctypes.data,0,2,out.ctypes.data,1,2)==0
    a=out.mean(axis=1);a[-441:]*=np.linspace(1,0,441)
    sprite[(n-first)*frames+offset:(n-first)*frames+offset+len(a)]=a
quiet(synth,0)
wavfile.write(root/'nylon_sprite.wav',sr,np.int16(np.clip(sprite,-1,1)*32767))
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(root/'nylon_sprite.wav'),'-codec:a','libmp3lame','-b:a','64k',str(root/'nylon_sprite.mp3')],check=True)
meta={'first':first,'last':last,'slot':slot,'pad':pad,'held':held,'sampleRate':sr,'velocity':73,'mp3':base64.b64encode((root/'nylon_sprite.mp3').read_bytes()).decode()}
(root/'nylon.json').write_text(json.dumps(meta,separators=(',',':')))
print('sprite bytes', (root/'nylon_sprite.mp3').stat().st_size, 'peak',np.max(np.abs(sprite)))
