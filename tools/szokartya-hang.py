#!/usr/bin/env python3
"""🖼️ Képes szókártyák – kiejtés hangfájlok generálása (Kokoro TTS, Apache 2.0).

Hangok: amerikai = af_heart (en-us), brit = bf_emma (en-gb). Kimenet: audio/szokartya/<us|uk>/<téma>/<kártya>.mp3
(mono, 40 kbit/s, ~5 KB/szó). Csak a hiányzó vagy megváltozott szövegű fájlokat készíti el újra
(audio/szokartya/hangok.json: fájl → kimondott szöveg).

Előkészítés (egyszer):
  pip install kokoro-onnx soundfile        (és kell az ffmpeg)
  a modell: https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
            → kokoro-v1.0.onnx és voices-v1.0.bin egy mappába
Használat:
  python3 tools/szokartya-hang.py <modellmappa>
A kimondott szöveg: a kártya `say` mezője, ha van, különben az `en` (amerikai) / `uk`, ha van, különben `en` (brit).
"""
import json, os, re, subprocess, sys, tempfile

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
VOICES = {'us': ('af_heart', 'en-us'), 'uk': ('bf_emma', 'en-gb')}


def trim(x, sr):
    """csend levágása: elöl 30 ms ráhagyás; a végén ott vág, ahol a hang a csúcs 5%-a alá halkul (a lecsengő
    „lihegést” levágja), utána 25 ms ráhagyás, és az utolsó 50 ms lágyan elhalkul (nincs kattanás)"""
    import numpy as np
    w = int(.02 * sr)
    n = len(x) // w
    if n < 3:
        return x
    rms = np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(axis=1))
    on = np.where(rms > rms.max() * 0.05)[0]
    if not len(on):
        return x
    a = max(0, on[0] * w - int(.03 * sr))
    b = min(len(x), (on[-1] + 1) * w + int(.025 * sr))
    y = x[a:b].copy()
    f = min(len(y), int(.05 * sr))
    y[-f:] *= np.linspace(1, 0, f)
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
    import soundfile as sf
    from kokoro_onnx import Kokoro
    md = sys.argv[1]
    k = Kokoro(os.path.join(md, 'kokoro-v1.0.onnx'), os.path.join(md, 'voices-v1.0.bin'))
    base = os.path.join(ROOT, 'audio/szokartya')
    man_path = os.path.join(base, 'hangok.json')
    man = json.load(open(man_path)) if os.path.exists(man_path) else {}
    if '--mind' in sys.argv:  # minden fájl újragenerálása (pl. új vágás után)
        man = {}
    made = 0
    keep = set()
    for t in topics():
        for c in t['cards']:
            for acc, (voice, lang) in VOICES.items():
                text = (c['say'] or c['en']) if acc == 'us' else (c['sayuk'] or c['uk'] or c['say'] or c['en'])
                rel = '%s/%s/%s.mp3' % (acc, t['id'], c['id'])
                keep.add(rel)
                dst = os.path.join(base, rel)
                if man.get(rel) == text and os.path.exists(dst):
                    continue
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                say = text if re.search(r'[.!?]$', text) else text + '.'
                samples, sr = k.create(say, voice=voice, speed=0.9, lang=lang)
                samples = trim(samples, sr)
                with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp:
                    sf.write(tmp.name, samples, sr)
                subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp.name, '-ac', '1', '-b:a', '40k', dst], check=True)
                os.unlink(tmp.name)
                man[rel] = text
                made += 1
                if made % 50 == 0:
                    print(made, 'kész…', flush=True)
    # elárvult fájlok törlése (törölt kártyák)
    for rel in list(man):
        if rel not in keep:
            p = os.path.join(base, rel)
            if os.path.exists(p):
                os.unlink(p)
            del man[rel]
    json.dump(dict(sorted(man.items())), open(man_path, 'w'), ensure_ascii=False, indent=0)
    print('✔', made, 'új hangfájl;', len(man), 'összesen')


if __name__ == '__main__':
    main()
