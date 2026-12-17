from decks import ROOT, PACKAGES, Collection, TemporaryDirectory, Path, build, curriculum, load, json, read
import time


def snapshot(c):
    return dict((row[0], row[1:]) for row in c.db.all(
        "select guid, n.id, n.mod, flds, tags, cards.* from notes n join cards on n.id=nid"))


def test_updates():
    decks = curriculum()
    revisions = json.loads(read("revisions.json"))
    with TemporaryDirectory() as tmp:
        path = Path(tmp)
        package = ROOT / "dist/Magyarul.apkg"
        fresh = Collection(str(path / "fresh.anki2"))
        try:
            load(fresh, package)
            assert not fresh.db.scalar("select count(*) from revlog")
            assert not fresh.db.scalar("select count(*) from cards where type != 0")
            for suffix, count, limit in [("",0,8), ("::Numbers",115,1), ("::Lessons",0,5),
                    ("::Lessons::Conversations",1475,5), ("::Lessons::Readings",350,5),
                    ("::Verbs",len(decks[1]),2)]:
                did = fresh.decks.id_for_name("Magyarul"+suffix)
                assert fresh.decks.config_dict_for_deck_id(did)["new"]["perDay"] == limit
                assert fresh.db.scalar("select count(*) from cards where did=?",did) == count
            for fields in decks[0].values():
                if fields[2] == "Numbers":
                    name = fields[4].split("]")[0].split(":")[1]
                    assert (Path(fresh.media.dir()) / name).stat().st_size > 0
            fresh.decks.select(fresh.decks.id_for_name("Magyarul"))
            assert fresh.sched.counts()[0] == 8
        finally:
            fresh.close()
        for i, name in enumerate(PACKAGES):
            decks = curriculum()
            c = Collection(str(path / (name+".anki2")))
            try:
                load(c, ROOT / "baseline" / (name+".apkg"))
                before = snapshot(c)
                assert len(before) == [1825,444][i]
                did = c.decks.id_for_name(name.replace("-", " "))
                assert c.decks.config_dict_for_deck_id(did)["new"]["perDay"] == [5,2][i]
                load(c, package)
                current = snapshot(c)
                assert {g:r[2].split(chr(31)) for g,r in current.items()} == (decks[0] | decks[1])
                assert all(current[g] == row for g,row in before.items() if g not in revisions)
                c.decks.select(did)
                card = c.sched.getCard()
                guid = card.note().guid
                c.sched.answerCard(card, 3)
                history = c.db.all("select * from revlog")
                assert history
                prior = snapshot(c)
                decks[i][guid][4] += " [test correction]"
                decks[i]["testGuid"+str(i)] = ["test prompt"] + decks[i][guid][1:]
                build(decks, revisions.copy(), path, int(time.time())+5)
                for _ in range(2):
                    load(c, path / "Magyarul.apkg")
                    after = snapshot(c)
                    assert len(after) == len(prior)+1
                    assert after[guid][2].split(chr(31)) == decks[i][guid]
                    assert after[guid][3:] == prior[guid][3:]
                    assert all(after[g]==row for g,row in prior.items() if g!=guid)
                    assert c.db.all("select * from revlog") == history
                print(name, "passed")
            finally:
                c.close()


if __name__ == "__main__":
    test_updates()
