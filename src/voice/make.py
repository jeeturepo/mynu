"""Records Mynu's fixed lines with Kokoro, an open voice model (Apache-2.0), so they sound natural and work offline.

Needs (on the computer that builds, not on phones): pip install kokoro-onnx, ffmpeg, node, and the model files
kokoro-v1.0.onnx and voices-v1.0.bin from https://github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0).
Run:  python3 voice/make.py MODEL_DIR     then  python3 build.py
Only new or changed lines are recorded; lines no longer in the game are removed. voice/lines.mjs says which lines.
"""
import json, re, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np
from kokoro_onnx import Kokoro

root = Path(__file__).resolve().parent.parent
out = root / "shell" / "voice"   # what phones get: one file of recordings per language, and the list
rec = root / "voice" / "rec"       # one mp3 per sentence, kept here so only new lines are recorded
# one voice per language: British English (says "zed" like Indian schools) and Hindi, both female like Mynu
VOICES = {"en": ("bf_emma", "en-gb"), "hi": ("hf_alpha", "hi")}
SPEED = 0.9  # a little slower than an adult's, for small children
# Words the model reads wrongly, given as sounds (IPA). Check by ear after a change: python3 voice/make.py MODEL_DIR --sample
SOUNDS = {
    "Touch the keys to sing: sa re ga ma pa dha ni sa!": "tˈʌtʃ ðə kˈiːz tə sˈɪŋ: sˈɑː, ɹˈeː, ɡˈɑː, mˈɑː, pˈɑː, dʰˈɑː, nˈiː, sˈɑː!",
    "The bear says grrr!": "ðə bˈeə sˈɛz ɡɹɹɹ!",
    "Eid Mubarak!": "ˈiːd mʊbˈɑːɹək!",
    "Happy Gurpurab!": "hˈapi ɡʊɾpˈʊɾəb!",
    "Happy Vaisakhi!": "hˈapi vɛːsˈɑːkʰiː!",
    "Happy Onam!": "hˈapi ˈəʊnəm!",
    "Paint with them in rangoli.": "pˈeɪnt wɪð ðˌɛm ɪn ɹəŋɡˈəʊliː.",
    "Pick a colour, then touch the rangoli.": "pˈɪk ɐ kˈʌlə, ðˈɛn tˈʌtʃ ðə ɹəŋɡˈəʊliː.",
}
def sounds(k, text, lang):
    if text in SOUNDS: return SOUNDS[text]
    p = k.tokenizer.phonemize(text.replace("।", "."), lang)
    # Hindi ड़ and ढ़ come out as "r." (a full stop inside the word, heard as a pause): use the right sound
    return re.sub(r"r\.(?=[^\s.,!?])", "ɽ", re.sub(r"r\.h", "ɽʰ", p)) if lang == "hi" else p
RECIPE = "kokoro-v1.0 " + " ".join(f"{k}={v[0]}" for k, v in sorted(VOICES.items())) + f" speed={SPEED} mp3-24k sounds-2"

model_dir = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
lines = json.loads(subprocess.run(["node", str(root / "voice" / "lines.mjs")], capture_output=True, text=True, check=True).stdout)
recipe = root / "voice" / "recipe.json"  # how the files were made; kept beside this script, not sent to phones
old = json.loads(recipe.read_text()) if recipe.exists() else {}
k = None
for lang, items in lines.items():
    folder = rec / lang; folder.mkdir(parents=True, exist_ok=True)
    keep = {name for name, _ in items}
    for f in folder.glob("*.mp3"):
        if f.stem not in keep or old.get("recipe") != RECIPE: f.unlink()
    for name, text in items:
        mp3 = folder / f"{name}.mp3"
        if mp3.exists(): continue
        k = k or Kokoro(str(model_dir / "kokoro-v1.0.onnx"), str(model_dir / "voices-v1.0.bin"))
        voice, code = VOICES[lang]
        # the Hindi full stop (।) is read as a full stop, so the voice falls at the end of the sentence
        samples, rate = k.create(sounds(k, text, code), voice=voice, speed=SPEED, lang=code, is_phonemes=True)
        with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
            w = wave.open(tmp.name, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
            w.writeframes((np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes()); w.close()
            # trim the silence at both ends, then a small file: speech needs little
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp.name, "-af",
                            "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,lowpass=f=10000",
                            "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "24k", "-map_metadata", "-1", str(mp3)], check=True)
        print(lang, name, text)
recipe.write_text(json.dumps({"recipe": RECIPE}) + "\n")
# phones get one file per language (the mp3s one after another) and where each sentence starts, so the first visit
# downloads two files, not hundreds
out.mkdir(parents=True, exist_ok=True)
clips = {}
for lang, items in lines.items():
    pack, at, index = bytearray(), 0, {}
    for name in sorted(name for name, _ in items):
        b = (rec / lang / f"{name}.mp3").read_bytes(); index[name] = [at, len(b)]; pack += b; at += len(b)
    (out / f"{lang}.bin").write_bytes(pack); clips[lang] = index
(out / "clips.js").write_text("// Made by voice/make.py: where each recorded sentence is in voice/LANG.bin, by its short name.\nwindow.CLIPS = " + json.dumps(clips, separators=(",", ":")) + ";\n")
size = sum((out / f"{l}.bin").stat().st_size for l in clips)
print(f"{sum(len(v) for v in clips.values())} recordings, {size / 1e6:.2f} MB")
