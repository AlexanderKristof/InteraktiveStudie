#!/usr/bin/env python3
"""🖼️ Képes szókártyák – MAGYAR kiejtés a „Magyart tanulok” irányhoz (Piper TTS, magyar női hang).

Kimenet: audio/szokartya/hu/<téma>/<kártya>.mp3 (mono, 40 kbit/s). Csak a hiányzó vagy megváltozott szövegű fájlokat
készíti el újra (audio/szokartya/hangok-hu.json: fájl → kimondott szöveg; külön az angol hangok jegyzékétől).

A kimondott szöveg ugyanaz, ami a kártyán nagyban látszik (js/szokartya.js: huWord): a kártya `hs` mezője, ha van,
különben a `hu` jelentés első (vesszőig tartó) tagja, zárójeles megjegyzés nélkül – pl. „orca, pofi” → „orca”,
„sült csirke (étel)” → „sült csirke”.

Előkészítés (egyszer):
  pip install piper-tts                     (és kell az ffmpeg)
  a hang (MIT/CC0 licencű Piper-hang):
    https://huggingface.co/rhasspy/piper-voices/tree/main/hu/hu_HU/<hang>/medium
    → hu_HU-<hang>-medium.onnx és hu_HU-<hang>-medium.onnx.json egy mappába
Használat:
  python3 tools/szokartya-hang-hu.py <a .onnx fájl útvonala> [length_scale, alap: 1.0]
"""
import json, os, re, subprocess, sys, tempfile, wave

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')


def hu_word(c):
    if c.get('hs'):
        return c['hs']
    x = str(c.get('hu') or '').split(',')[0]
    x = re.sub(r'\s*\([^)]*\)\s*', ' ', x)
    x = re.sub(r'\s+', ' ', x).strip()
    return x or str(c.get('hu') or '')


def topics():
    js = "const fs=require('fs'),vm=require('vm');const d=process.argv[1],o=[];" \
         "fs.readdirSync(d).filter(f=>/\\.js$/.test(f)&&f!=='index.js').sort().forEach(f=>vm.runInNewContext(fs.readFileSync(d+'/'+f,'utf8'),{STUDIE:{addSzokartya:t=>o.push({id:t.id,cards:t.cards.map(c=>({id:c.id,hu:c.hu||'',hs:c.hs||''}))})}}));" \
         "process.stdout.write(JSON.stringify(o))"
    out = subprocess.run(['node', '-e', js, os.path.join(ROOT, 'data/szokartya')], capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    import warnings
    warnings.filterwarnings('ignore')
    from piper import PiperVoice, SynthesisConfig
    voice = PiperVoice.load(sys.argv[1])
    cfg = SynthesisConfig(length_scale=float(sys.argv[2]) if len(sys.argv) > 2 else 1.0)
    base = os.path.join(ROOT, 'audio/szokartya')
    man_path = os.path.join(base, 'hangok-hu.json')
    man = json.load(open(man_path)) if os.path.exists(man_path) else {}
    made, keep = 0, set()
    for t in topics():
        for c in t['cards']:
            text = hu_word(c)
            rel = 'hu/%s/%s.mp3' % (t['id'], c['id'])
            keep.add(rel)
            dst = os.path.join(base, rel)
            if man.get(rel) == text and os.path.exists(dst):
                continue
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            say = text if re.search(r'[.!?]$', text) else text + '.'
            with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp:
                name = tmp.name
            with wave.open(name, 'wb') as w:
                voice.synthesize_wav(say, w, syn_config=cfg)
            # csend levágása az elején/végén (kis ráhagyással), 40 kbit/s mono mp3
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', name, '-af',
                            'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,'
                            'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.18,areverse',
                            '-ac', '1', '-b:a', '40k', dst], check=True)
            os.unlink(name)
            man[rel] = text
            made += 1
            if made % 100 == 0:
                print(made, 'kész…', flush=True)
    for rel in list(man):
        if rel not in keep:
            p = os.path.join(base, rel)
            if os.path.exists(p):
                os.unlink(p)
            del man[rel]
    json.dump(dict(sorted(man.items())), open(man_path, 'w'), ensure_ascii=False, indent=0)
    print('✔', made, 'új magyar hangfájl;', len(man), 'összesen')


if __name__ == '__main__':
    main()
