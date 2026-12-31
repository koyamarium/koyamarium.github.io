#!/opt/anaconda3/bin/python3
"""Rebuild small CC0 phoneme assets from the preserved local source excerpts."""
from pathlib import Path
import importlib.util,json,hashlib,wave
import numpy as np
from scipy.signal import resample_poly

ROOT=Path(__file__).resolve().parent
PROJECT=ROOT.parents[2]
SOURCE=PROJECT/'audio-prototypes/voice-lab-04/prepare_palette.py'
spec=importlib.util.spec_from_file_location('voice_palette_source',SOURCE)
source=importlib.util.module_from_spec(spec);spec.loader.exec_module(source)

def main():
    assets={}
    for voice,phonemes in [('air','mua'),('cicada','mua'),('quake','mu')]:
        for phoneme in phonemes:
            data,marks,provenance=source.source(voice,phoneme)
            data=resample_poly(data,3,4)
            scale=min(1.,.9/(float(abs(data).max())+1e-12));data*=scale
            name=voice+'-'+phoneme+'.wav';path=ROOT/name
            with wave.open(str(path),'wb') as f:
                f.setnchannels(1);f.setsampwidth(2);f.setframerate(24000)
                f.writeframes(np.round(data*32767).astype('<i2').tobytes())
            assets[voice+'/'+phoneme]={'file':name,'marks':np.round(marks*.75).astype(int).tolist(),
                'midi':source.VOICES[voice],'source_sha256':provenance['sha256'],
                'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
    presets=[]
    for preset in source.PRESETS:
        presets.append({**preset,'range':[60,72] if preset['source'] in ['air','air+cicada'] else [48,60]})
    bank={'version':1,'sampleRate':24000,'license':'CC0-1.0','author':'Nathan Ho / OddVoices vocal data',
          'revision':'33a248af8df88edf5166593bf36b7e24e7bc1f94','assets':assets,'presets':presets}
    (ROOT/'bank.json').write_text(json.dumps(bank,ensure_ascii=False,separators=(',',':'))+'\n')
    print(json.dumps({'phonemes':len(assets),'sampleRate':24000,'asset_bytes':sum((ROOT/a['file']).stat().st_size for a in assets.values())}))

if __name__=='__main__':main()
