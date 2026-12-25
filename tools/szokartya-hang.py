#!/usr/bin/env python3
"""🖼️ Képes szókártyák – angol kiejtés hangfájlok generálása (Piper TTS, en_US-hfc_female-medium, MIT/CC0).

A hang: amerikai női „HFC” (a megrendelő választotta: nincs levegővétel a szó elején és „t”-s kipattanás a végén,
ami a korábbi Kokoro-hangnál zavart). Kimenet:
  audio/szokartya/us/<téma>/<kártya>.mp3 – minden kártyához (a `say` mező, ha van, különben az `en`);
  audio/szokartya/uk/<téma>/<kártya>.mp3 – csak ahol a brit alak más (`sayuk` vagy `uk` mező), pl. colour, rubbish.
  A többi kártyánál a brit beállítás is a us fájlt játssza le (js/szokartya.js).
mono, 40 kbit/s. Csak a hiányzó vagy megváltozott szövegű fájlokat készíti el (audio/szokartya/hangok.json).

Előkészítés (egyszer):
  pip install piper-tts soundfile numpy     (és kell az ffmpeg)
  https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/hfc_female/medium
    → en_US-hfc_female-medium.onnx és en_US-hfc_female-medium.onnx.json
Használat:
  python3 tools/szokartya-hang.py <a .onnx fájl útvonala> [--mind]     (--mind: mindent újragenerál)
"""
import io, json, os, re, subprocess, sys, tempfile, wave

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')


def tidy(x, sr):
    """csend levágása: elöl 20 ms, hátul 60 ms ráhagyás, 10 ms be- és 40 ms kihalkítás (nincs kattanás)"""
    import numpy as np
    r = np.abs(x)
    i = np.where(r > r.max() * 0.02)[0]
    if not len(i):
        return x
    y = x[max(0, i[0] - int(.02 * sr)):min(len(x), i[-1] + int(.06 * sr))].astype(np.float32).copy()
    f = min(len(y), int(.04 * sr)); y[-f:] *= np.linspace(1, 0, f)
    g = min(len(y), int(.01 * sr)); y[:g] *= np.linspace(0, 1, g)
    return y


def topics():
    js = "const fs=require('fs'),vm=require('vm');const d=process.argv[1],o=[];" \
         "fs.readdirSync(d).filter(f=>/\\.js$/.test(f)&&f!=='index.js').sort().forEach(f=>vm.runInNewContext(fs.readFileSync(d+'/'+f,'utf8'),{STUDIE:{addSzokartya:t=>o.push({id:t.id,cards:t.cards.map(c=>({id:c.id,en:c.en,uk:c.uk||'',say:c.say||'',sayuk:c.sayuk||''}))})}}));" \
         "process.stdout.write(JSON.stringify(o))"
    out = subprocess.run(['node', '-e', js, os.path.join(ROOT, 'data/szokartya')], capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    import warnings; warnings.filterwarnings('ignore')
    import soundfile as sf
    from piper import PiperVoice, SynthesisConfig
    voice = PiperVoice.load(sys.argv[1])
    cfg = SynthesisConfig(length_scale=1.1)
    base = os.path.join(ROOT, 'audio/szokartya')
    man_path = os.path.join(base, 'hangok.json')
    man = {} if '--mind' in sys.argv or not os.path.exists(man_path) else json.load(open(man_path))
    made, keep = 0, set()
    for t in topics():
        for c in t['cards']:
            jobs = [('us', c['say'] or c['en'])]
            if c['sayuk'] or c['uk']:
                jobs.append(('uk', c['sayuk'] or c['uk']))
            for acc, text in jobs:
                rel = '%s/%s/%s.mp3' % (acc, t['id'], c['id'])
                keep.add(rel)
                dst = os.path.join(base, rel)
                if man.get(rel) == text and os.path.exists(dst):
                    continue
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                say = text if re.search(r'[.!?]$', text) else text + '.'
                buf = io.BytesIO()
                with wave.open(buf, 'wb') as w:
                    voice.synthesize_wav(say, w, syn_config=cfg)
                buf.seek(0)
                x, sr = sf.read(buf)
                with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp:
                    sf.write(tmp.name, tidy(x, sr), sr)
                subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp.name, '-ac', '1', '-b:a', '40k', dst], check=True)
                os.unlink(tmp.name)
                man[rel] = text
                made += 1
                if made % 200 == 0:
                    print(made, 'kész…', flush=True)
    # elárvult fájlok törlése (törölt kártyák, már nem kellő brit fájlok)
    for root, _, files in os.walk(base):
        for f in files:
            if f.endswith('.mp3'):
                rel = os.path.relpath(os.path.join(root, f), base).replace(os.sep, '/')
                if rel not in keep:
                    os.unlink(os.path.join(root, f)); man.pop(rel, None)
    for rel in list(man):
        if rel not in keep:
            del man[rel]
    json.dump(dict(sorted(man.items())), open(man_path, 'w'), ensure_ascii=False, indent=0)
    print('✔', made, 'új hangfájl;', len(man), 'összesen')


if __name__ == '__main__':
    main()
