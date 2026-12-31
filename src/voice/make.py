"""Records Mynu's fixed lines with Kokoro, an open voice model (Apache-2.0), so they sound natural and work offline.

Needs (on the computer that builds, not on phones): pip install kokoro-onnx, ffmpeg, node, and the model files
kokoro-v1.0.onnx and voices-v1.0.bin from https://github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0).
Run:  python3 voice/make.py MODEL_DIR     then  python3 build.py
Only new or changed lines are recorded; lines no longer in the game are removed. voice/lines.mjs says which lines.
"""
import json, re, subprocess, sys, tempfile, unicodedata, wave
from pathlib import Path
import numpy as np
from kokoro_onnx import Kokoro

root = Path(__file__).resolve().parent.parent
out = root / "shell" / "voice"   # what phones get: one file of recordings per language, and the list
rec = root / "voice" / "rec"       # one mp3 per sentence, kept here so only new lines are recorded
# One voice for both languages, so Mynu sounds the same in English and Hindi (the family's choice, 31 Dec 2026):
# the Hindi voice, reading English with British English sounds (it says "zed", like Indian schools)
VOICES = {"en": ("hf_alpha", "en-gb"), "hi": ("hf_alpha", "hi")}
SPEED = 0.9  # a little slower than an adult's, for small children
# Words the model reads wrongly, given as sounds (IPA). Check by ear after a change: python3 voice/make.py MODEL_DIR --sample
SOUNDS = {
    "Touch the keys to sing: sa re ga ma pa dha ni sa!": "tˈʌtʃ ðə kˈiːz tə sˈɪŋ: sˈɑː, ɹˈeː, ɡˈɑː, mˈɑː, pˈɑː, dʰˈɑː, nˈiː, sˈɑː!",
    "Eid Mubarak!": "ˈiːd mʊbˈɑːɹək!",
    "Happy Gurpurab!": "hˈapi ɡʊɾpˈʊɾəb!",
    "Happy Vaisakhi!": "hˈapi vɛːsˈɑːkʰiː!",
    "Happy Onam!": "hˈapi ˈəʊnəm!",
    "Paint with them in rangoli.": "pˈeɪnt wɪð ðˌɛm ɪn ɹəŋɡˈəʊliː.",
    "Pick a colour, then touch the rangoli.": "pˈɪk ɐ kˈʌlə, ðˈɛn tˈʌtʃ ðə ɹəŋɡˈəʊliː.",
    "Happy Buddha Purnima!": "hˈapi bˈʊdə pˈʊɾnɪmɑː!",
    "Happy Sankranti, Pongal and Lohri!": "hˈapi sʌŋkɹˈɑːnti, pˈɒŋɡʌl and lˈəʊɹiː!",
    # Hindi: espeak adds a vowel after ढ़ and ह (chadhate, kahane, lohari) and shortens ऊ
    "चलो, चढ़ते रहें।": "cˈʌloː, cˈʌɽʰteː ɾˈʌhẽː.",
    "नमस्ते कहने के लिए छुओ।": "nəmˈʌsteː kˈʌhneː keː lˈɪeː cʰˈʊoː.",
    "आज तुमने कौन-सा जानवर देखा?": "ˈaːɟ tˈʊmneː kˈɔːnsaː ɟˈaːnʋəɾ dˈeːkʰaː?",
    "मकर संक्रांति, पोंगल और लोहड़ी की बधाई!": "mˈʌkəɾ səŋkɾˈaːnti, pˈõːɡəl ɔːɾ lˈoːhɽiː ki bədʰˈaːiː!",
    "खिड़की से दूर देखो, हाथ ऊपर करके अंगड़ाई लो, और उँगलियाँ हिलाओ।": "kʰˈɪɽkiː seː dˈuːɾ dˈeːkʰoː, hˈaːtʰ ˈuːpəɾ kˈʌɾkeː ʌŋɡɽˈaːiː lˈoː, ɔːɾ ˈʊŋɡlɪjãː hɪlˈaːoː.",
    "मैनू जाग गई!": "mˈɛːnuː ɟˈaːɡ ɡəˈiː!",
    "तुम्हारी स्टिकर बुक भर गई!": "tʊmhˌaːɾi sʈˈɪkəɾ bˈʊk bʰˈʌɾ ɡəˈiː!",
}
# nasal vowels must be a letter and a combining tilde (ẽ as e + ◌̃), as the model knows them
SOUNDS = {k: unicodedata.normalize("NFD", v) for k, v in SOUNDS.items()}
def sounds(k, text, lang):
    if text in SOUNDS: return SOUNDS[text]
    p = k.tokenizer.phonemize(text.replace("।", "."), lang)
    # Hindi ड़ and ढ़ come out as "r." (a full stop inside the word, heard as a pause): use the right sound
    # (also at the end of a word); and espeak doubles k and p before य (क्या, प्यारा), which Hindi doesn't
    if lang != "hi": return p
    p = re.sub(r"r\.", "ɽ", re.sub(r"r\.h", "ɽʰ", p))
    return re.sub(r"([kp])ː(?=j)", r"\1", p)
RECIPE = "kokoro-v1.0 " + " ".join(f"{k}={v[0]}" for k, v in sorted(VOICES.items())) + f" speed={SPEED} mp3-24k sounds-4"

model_dir = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
lines = json.loads(subprocess.run(["node", str(root / "voice" / "lines.mjs")], capture_output=True, text=True, check=True).stdout)
recipe = root / "voice" / "recipe.json"  # how the files were made; kept beside this script, not sent to phones
old = json.loads(recipe.read_text()) if recipe.exists() else {}
every = {text for items in lines.values() for _, text in items}
for text in SOUNDS:
    if text not in every: sys.exit(f"SOUNDS has a line the game no longer says: {text}")
k = None
for lang, items in lines.items():
    folder = rec / lang; folder.mkdir(parents=True, exist_ok=True)
    keep = {name for name, _ in items}
    for f in folder.glob("*.mp3"):
        if f.stem not in keep or old.get("recipe") != RECIPE: f.unlink()
    for name, text in items:
        mp3 = folder / f"{name}.mp3"
        if mp3.exists(): continue
        if not k:
            k = Kokoro(str(model_dir / "kokoro-v1.0.onnx"), str(model_dir / "voices-v1.0.bin"))
            for t, p in SOUNDS.items():  # a sound the model doesn't know would be dropped without a word
                if any(c not in k.tokenizer.vocab for c in p): sys.exit(f"SOUNDS for {t} has a sign the model doesn't know")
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
