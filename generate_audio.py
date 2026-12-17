"""Generate the offline Hungarian phrase library with Piper's hu_HU-imre-medium."""
from pathlib import Path
from hashlib import sha256
import json


# Standalone cardinal numbers differ from unstressed articles.
PRONUNCIATION = {"egy":"[[ˈɛɟː.]]", "nulla":"[[nˈulːɒ.]]", "Aquincum":"Akvinkum."}


def clip_id(line):
    return sha256(PRONUNCIATION.get(line,line).encode()).hexdigest()[:16]


def phrases(root):
    text = (root / "data/lessons.js").read_text(encoding="utf-8-sig")
    lessons = json.JSONDecoder().raw_decode(text.split("=", 1)[1].strip())[0]
    lines = [hu for _, pairs, _ in lessons for hu, *_ in pairs]
    extra = (root/"data/extra.js").read_text(encoding="utf8").split("=",1)[1]
    lines.extend(pair[0] for pair in json.JSONDecoder().raw_decode(extra.strip())[0])
    numbers = (root/"data/numbers.js").read_text(encoding="utf8").split("=",1)[1]
    lines.extend(row[1] for row in json.JSONDecoder().raw_decode(numbers.strip())[0])
    study = (root/"data/study.js").read_text(encoding="utf8").split("=",1)[1]
    groups = json.JSONDecoder().raw_decode(study.strip())[0]
    lines.extend(row[0] for group in groups.values() for row in group)
    entries = (root/"data/endings.js").read_text(encoding="utf8").split("=",1)[1]
    for entries_group in json.JSONDecoder().raw_decode(entries.strip())[0].values():
        lines.extend(entry[0] for entry in entries_group)
    verbs = (root/"data/verbs.js").read_text(encoding="utf8").split("=",1)[1]
    for inf, _, rows, *_ in json.JSONDecoder().raw_decode(verbs.strip())[0]:
        lines.extend(word for row in rows for word in row)
    path = (root/"assets/path.js").read_text(encoding="utf8")
    units = path.split("const extensions=`", 1)[1].split("`", 1)[0]
    for unit in units.splitlines():
        fields = unit.split("|")
        lines.append(fields[2])
        lines.extend(pair.split(" · ")[0] for pair in fields[5].split(" / "))
    for pair in ("Miért gondolod így?", "És neked?", "Egyrészt… másrészt…", "Azért…, mert…"):
        lines.append(pair)
    grammar = (root/"assets/grammar.js").read_text(encoding="utf8")
    for row in grammar.splitlines():
        if row.count("|")==10 and "*" in row:
            fields = row.split("|")
            lines.append(fields[3].replace("*",""))
            lines.append(fields[7].replace("_",fields[8]))
    return {line: clip_id(line) for line in lines}


def generate():
    import lameenc
    import onnxruntime as ort
    from piper_tts import PiperVoice, SynthesisConfig
    from piper_tts.config import PiperConfig

    root = Path(__file__).resolve().parent
    folder = root / "audio"
    folder.mkdir(exist_ok=True)
    options = ort.SessionOptions()
    options.intra_op_num_threads = 3
    session = ort.InferenceSession(str(root/"dist/imre.onnx"), options, providers=["CPUExecutionProvider"])
    config = PiperConfig.from_dict(json.loads((root/"dist/imre.onnx.json").read_text(encoding="utf8")))
    voice = PiperVoice(session, config)
    settings = SynthesisConfig(length_scale=1.10, noise_scale=.5, noise_w_scale=.333)
    index = phrases(root)
    print(len(index), "unique lines", flush=True)
    for n,(line,key) in enumerate(index.items()):
        path = folder / (key+".mp3")
        if path.exists():
            continue
        encoder = lameenc.Encoder()
        encoder.set_in_sample_rate(config.sample_rate)
        encoder.set_channels(1)
        encoder.set_bit_rate(64)
        encoder.set_quality(2)
        pcm = b"".join(chunk.audio_int16_bytes for chunk in voice.synthesize(PRONUNCIATION.get(line,line), settings))
        if not pcm or not any(pcm):
            raise ValueError(line)
        audio = encoder.encode(pcm + bytes(8800)) + encoder.flush()
        path.write_bytes(audio)
        if n%100==0:
            print(n, line, len(audio), flush=True)
    (root/"assets/audio.js").write_text("const clips = "+json.dumps(index,ensure_ascii=False,indent=1)+";\n",encoding="utf8")


if __name__ == "__main__":
    generate()
