"""Stage the offline site for GitHub Pages with content-specific asset URLs."""
from hashlib import sha256
from pathlib import Path
from shutil import copyfile
import json
from generate_audio import phrases


def build(source, output):
    output.mkdir(parents=True, exist_ok=True)

    def asset(name, content=None):
        path = Path(name)
        if content is None:
            content = (source / path).read_bytes()
        digest = sha256(content).hexdigest()[:16]
        return f"{name}?v={digest}"

    index = phrases(source)
    manifest = (source/"assets/audio.js").read_text(encoding="utf8").split("=",1)[1]
    if json.JSONDecoder().raw_decode(manifest.strip())[0] != index:
        raise ValueError("Refresh the Hungarian audio with generate_audio.py")
    (output/"audio").mkdir(exist_ok=True)
    for key in index.values():
        name = f"audio/{key}.mp3"
        copyfile(source/name, output/name)

    art = asset("assets/city.svg")
    css = (source / "assets/style.css").read_bytes()
    css = css.replace(b"url(city.svg)", f"url({Path(art).name})".encode())
    html = (source / "index.html").read_text(encoding="utf8")
    for name in ('data/endings.js','data/study.js','assets/grammar.css','assets/grammar.js','assets/everyday.css','assets/everyday.js','assets/alphabet.css','assets/alphabet.js','assets/games.css','assets/games.js', "downloads/Magyarul.apkg", "assets/style.css", "assets/guide.js", "assets/speaking.js", "assets/path.js", "assets/audio.js", "data/extra.js", "assets/numbers.js", "data/numbers.js", "assets/app.js", "data/verbs.js", "data/lessons.js"):
        url = asset(name, css if name.endswith(".css") else None)
        if f"./{name}" not in html:
            raise ValueError(f"Missing site reference to {name}")
        html = html.replace(f"./{name}", f"./{url}")

    # Keep stable filenames so cached HTML still works after a deployment.
    for folder in ("assets", "data", "downloads"):
        for path in (source / folder).iterdir():
            if path.suffix in {".svg", ".css", ".js", ".apkg", ".pdf", ".png"}:
                target = output / folder / path.name
                target.parent.mkdir(parents=True, exist_ok=True)
                if path.name == "style.css":
                    target.write_bytes(css)
                else:
                    copyfile(path, target)
    (output / "index.html").write_text(html, encoding="utf8")


if __name__ == "__main__":
    build(Path(__file__).resolve().parent, Path("dist/site"))
