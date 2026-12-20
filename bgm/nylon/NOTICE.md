# TimGM6mb nylon guitar / ナイロンギター音源

TimGM6mb.sf2 — Copyright 2004 Tim Brechbill; 2010 David Bolton. GPL version 2 only. The original SoundFont is available beside the derived mono MP3 single-note sprite; the derived sample data is provided under GPL-2.0-only, separate from the site's MIT implementation code.

- [Original SoundFont / 元音源](TimGM6mb.sf2)
- [Full GPL v2 license / ライセンス](GPL-2.txt)
- [Upstream copyright and provenance / 出典・著作権](COPYRIGHT.txt)
- [Regeneration script / 再生成コード](build_guitar.py)
- [Rendered single-note sprite / 単音素材](nylon_sprite.mp3)

Bank 0, program 24, MIDI pitches 48–84, velocity 73, 44.1 kHz, 3-second slots, 60 ms leading silence. FluidSynth chorus/reverb off; mono MP3, 64 kbps. Browser applies the approved EQ and articulation. No complete song is included. Regenerate with Python 3, NumPy, SciPy, libfluidsynth.so.3 and FFmpeg/libmp3lame: run `python build_guitar.py` next to the SoundFont.

SHA256 original SF2: c5378b62028c920cb11e4803327983fee2f2cdff5dc89c708e39da417e51c854
SHA256 MP3: c0b420611fb5c4c3b2ed4d83b9dfbeb515a8dab98f193024a216590cff2a5225

This material retains its own license and notices. No additional restrictions on GPL-covered material are intended. This notice does not guarantee third-party rights clearance.
