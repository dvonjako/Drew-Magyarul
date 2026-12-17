"""Build Anki updates from the same data the offline site loads."""
import argparse
from html import escape
from grammar import explain, browser_data
import hashlib
import json
import time
from pathlib import Path
from tempfile import TemporaryDirectory

from anki.collection import Collection, ImportAnkiPackageRequest, ExportAnkiPackageOptions

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
LEDGER = DATA / "revisions.json"
PACKAGES = ["Magyarul", "Magyarul-Verbs"]


def read(name):
    return (DATA / name).read_text(encoding="utf-8-sig")


def array(source):
    return json.JSONDecoder().raw_decode(source.split("=", 1)[1].strip())[0]


def curriculum():
    originals = json.loads(read("note-ids.json"))
    modes = {x["guid"]: x["mode"] for x in originals}
    decks = [{}, {}]
    def put(index, guid, fields):
        if not guid or any(guid in deck for deck in decks):
            raise ValueError(f"Invalid or duplicate GUID {guid}")
        decks[index][guid] = fields

    for i, (title, pairs, hint) in enumerate(array(read("lessons.js")), 1):
        for pos, (hu, en, *ids) in enumerate(pairs):
            tip = escape(hint)
            if pos >= 5:
                # Pair consecutive turns. Keep the reading comprehension answer
                # paired with its own question, never with the story's last line.
                other = pos + 1 if pos % 2 else pos - 1
                label = "Next line" if other > pos else "Previous line"
                line, translation = pairs[other][:2]
                tip = (f"<b>{label}</b><br>{escape(line)}<br><i>{escape(translation)}</i>"
                       f"<br><br>{tip}")
            for guid in ids:
                mode = modes.get(guid, "Say it in Hungarian")
                front, back = (hu, en) if mode.startswith("Read") else (en, hu)
                put(0, guid, [front, back, f"{i:02} · {title}", mode, tip, hu])

    source = read("verbs.js")
    people = array(source.split("const P ")[1])
    labels = array(source.split("const T ")[1])
    verbs = array(source)
    if (ROOT/"assets/guide.js").read_text(encoding="utf-8-sig") != browser_data(verbs):
        raise ValueError("Run python grammar.py to refresh the shared grammar notes")
    for verb in verbs:
        inf, en, rows, cues, ids = verb
        for k, (row, keys) in enumerate(zip(rows, ids, strict=True)):
            cue = cues[k // 2]
            for person, ans, guid in zip(people, row, keys, strict=True):
                phrase = f"{cue} {ans}" if inf == "lenni" else f"{ans} {cue}"
                hint = f"{person.capitalize()} {phrase}."
                alt = {"játszom":"játszok", "eszem":"eszek", "iszom":"iszok", "dolgozom":"dolgozok", "alszom":"alszok"}.get(ans)
                if k == 0 and alt:
                    hint += "  •  Also heard in conversation — " + alt
                meaning, split, why, reason, contrast = map(escape, explain(verb,k,people.index(person)))
                hint = (f"<b>{meaning}</b><br>{hint}<hr><b>{split}</b><br>{why}"
                        f"<br><br>{reason}<br><br><b>Compare</b><br>{contrast}")
                put(1, guid, [person+" + "+inf, ans, labels[k], "to "+en+" · ___ "+cue, hint, ans])
    for number, word, hint, guid in array(read("numbers.js")):
        clip = hashlib.sha256(word.encode()).hexdigest()[:16]+".mp3"
        put(0, guid, [f"{number:,}", word, "Numbers", "Say the number in Hungarian",
                      f"[sound:{clip}]<br>{escape(hint)}", word])
    return decks


def load(col, path):
    req = ImportAnkiPackageRequest(package_path=str(path.resolve()))
    req.options.with_deck_configs = True
    return col.import_anki_package(req)


def build_sections(decks, revisions, output, stamp):
    output.mkdir(parents=True, exist_ok=True)
    for name, desired in zip(PACKAGES, decks, strict=True):
        with TemporaryDirectory() as tmp:
            col = Collection(str(Path(tmp) / "collection.anki2"))
            try:
                load(col, ROOT / "baseline" / (name + ".apkg"))
                notes = dict(col.db.all("select guid,id from notes"))
                if notes.keys() - desired.keys():
                    raise ValueError("Refusing to remove existing notes")
                deck_id = col.decks.id_for_name(name.replace("-", " "))
                model = col.get_note(next(iter(notes.values()))).note_type()
                last_due = col.db.scalar("select max(due) from cards")
                for guid, fields in desired.items():
                    note = col.get_note(notes[guid]) if guid in notes else col.new_note(model)
                    key = hashlib.sha256(json.dumps(fields).encode()).hexdigest()
                    if guid in revisions or fields != note.fields:
                        old, mod = revisions.get(guid, [None, note.mod])
                        if key != old:
                            revisions[guid] = [key, max(stamp, mod + 1)]
                        note.fields = fields
                        if guid in notes:
                            col.update_note(note)
                        else:
                            note.guid = guid
                            if name == "Magyarul-Verbs" and " + " in fields[0]:
                                person, verb = fields[0].split(" + ")
                                tense, form = fields[2].split()[::2]
                                note.tags = [f"Form::{form}", f"Person::{person}",
                                             f"Tense::{tense}", f"Verb::{verb}"]
                            if fields[2] == "Numbers":
                                note.tags = ["Numbers"]
                            col.add_note(note, deck_id)
                            last_due += 1
                            col.db.execute("update cards set due=? where nid=?", last_due, note.id)
                        col.db.execute("update notes set mod=? where id=?", revisions[guid][1], note.id)
                col.export_anki_package(out_path=str((output / (name+".apkg")).resolve()),
                    options=ExportAnkiPackageOptions(with_deck_configs=True), limit=None)
            finally:
                col.close()


def build(decks, revisions, output, stamp):
    output.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as tmp:
        staging = Path(tmp)
        build_sections(decks, revisions, staging, stamp)
        col = Collection(str(staging / "combined.anki2"))
        try:
            for name in PACKAGES:
                load(col, staging / (name + ".apkg"))
            manager = col.decks
            main = manager.id_for_name("Magyarul")
            verb = manager.id_for_name("Magyarul Verbs")
            lessons = "Magyarul::Lessons"
            manager.rename(verb, "Magyarul::Verbs")
            lesson_config = manager.get(main)["conf"]
            for name in [lessons, lessons+"::Conversations", lessons+"::Readings"]:
                deck = manager.get(manager.id(name))
                deck["conf"] = lesson_config
                manager.save(deck)
            parent = manager.get(main)
            preset = manager.add_config("Magyarul daily", clone_from=manager.config_dict_for_deck_id(main))
            preset["new"]["perDay"] = 8
            manager.save(preset)
            parent["conf"] = preset["id"]
            manager.save(parent)
            number_id = manager.id("Magyarul::Numbers")
            numbers = manager.get(number_id)
            config = manager.add_config("Magyarul numbers", clone_from=preset)
            config["new"]["perDay"] = 1
            manager.save(config)
            numbers["conf"] = config["id"]
            manager.save(numbers)
            for _, word, _, _ in array(read("numbers.js")):
                filename = hashlib.sha256(word.encode()).hexdigest()[:16]+".mp3"
                col.media.add_file(str(ROOT/"audio"/filename))
            # Use the original curriculum units, keeping each card's due position.
            sections = {"Conversations": [], "Readings": []}
            for cid, fields in col.db.all("select cards.id,flds from cards join notes on nid=notes.id where did=?", main):
                unit_name = fields.split(chr(31))[2]
                if unit_name == "Numbers":
                    col.set_deck([cid], number_id)
                    continue
                unit = int(unit_name.split()[0])
                sections["Conversations" if unit < 60 else "Readings"].append(cid)
            for section, ids in sections.items():
                col.set_deck(ids, manager.id_for_name(lessons+"::"+section))
            col.export_anki_package(out_path=str((output / "Magyarul.apkg").resolve()),
                options=ExportAnkiPackageOptions(with_deck_configs=True, with_media=True), limit=None)
        finally:
            col.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--record", action="store_true")
    args = parser.parse_args()
    previous = json.loads(read("revisions.json"))
    revisions = previous.copy()
    build(curriculum(), revisions, ROOT / "dist", int(time.time()))
    if revisions != previous:
        if not args.record:
            raise SystemExit(f"{len(revisions)} revisions pending. Review changes before using --record")
        LEDGER.write_text(json.dumps(revisions, indent=2, sort_keys=True)+"\n", encoding="utf8")
