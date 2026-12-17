"""Shared learner notes for the browser and the backs of Anki cards."""
import json
from pathlib import Path

# English third-person and past forms, aligned by Hungarian infinitive.
FORMS = dict(line.split(" ",1) for line in """lenni is|was
menni goes|went
jönni comes|came
játszani plays|played
kérni asks for|asked for
csinálni does or makes|did or made
látni sees|saw
tudni knows|knew
szeretni likes or loves|liked or loved
tanulni studies|studied
írni writes|wrote
olvasni reads|read
rajzolni draws|drew
beszélni speaks|spoke
adni gives|gave
venni buys|bought
enni eats|ate
inni drinks|drank
akarni wants|wanted
nézni watches|watched
várni waits for|waited for
találni finds|found
kínálni offers|offered
használni uses|used
próbálni rehearses|rehearsed
mondani says|said
hallani hears|heard
kapni gets|got
hívni calls|called
hozni brings|brought
vágni cuts|cut
mosni washes|washed
főzni cooks|cooked
keresni looks for|looked for
kérdezni asks|asked
küldeni sends|sent
érteni understands|understood
mutatni shows|showed
választani chooses|chose
segíteni helps|helped
indulni leaves|left
maradni stays|stayed
pihenni rests|rested
futni runs|ran
sétálni walks|walked
focizni plays soccer|played soccer
edzeni works out|worked out
aludni sleeps|slept
ülni sits|sat
állni stands|stood
dolgozni works|worked
programozni codes|coded
tervezni designs|designed
javítani fixes|fixed
tesztelni tests|tested
dobni rolls|rolled
festeni paints|painted
mérni measures|measured
számolni calculates|calculated
gyakorolni practices|practiced""".splitlines())

CUES = {
    "otthon": "at home",
    "az iskolába": "to school",
    "haza": "home",
    "egyedül": "alone",
    "ezt a játékot": "this game",
    "egy almát": "an apple",
    "az almát": "the apple",
    "egy játékot": "a game",
    "a játékot": "the game",
    "egy házat": "a house",
    "a házat": "the house",
    "egy jó viccet": "a good joke",
    "a választ": "the answer",
    "rajzolni": "to draw",
    "a zenét": "music",
    "magyarul": "Hungarian",
    "a verset": "the poem",
    "egy levelet": "a letter",
    "a levelet": "the letter",
    "egy könyvet": "a book",
    "a könyvet": "the book",
    "egy macskát": "a cat",
    "a macskát": "the cat",
    "a nyelvet": "the language",
    "egy kártyát": "a card",
    "a kártyát": "the card",
    "vizet": "water",
    "a vizet": "the water",
    "játszani": "to play",
    "egy filmet": "a movie",
    "a filmet": "the movie",
    "egy barátot": "a friend",
    "a buszt": "the bus",
    "a kulcsot": "the key",
    "a süteményt": "the cake",
    "egy programot": "a program",
    "a gépet": "the computer",
    "egy jelenetet": "a scene",
    "a darabot": "the play",
    "egy mondatot": "a sentence",
    "egy hangot": "a sound",
    "egy üzenetet": "a message",
    "az ajándékot": "the gift",
    "az orvost": "the doctor",
    "a poharat": "the glass",
    "papírt": "paper",
    "a kenyeret": "the bread",
    "ruhát": "clothes",
    "az autót": "the car",
    "levest": "soup",
    "a vacsorát": "dinner",
    "valamit": "something",
    "az időpontot": "about the time",
    "egy képet": "a picture",
    "az üzenetet": "the message",
    "egy szót": "a word",
    "a kérdést": "the question",
    "egy rajzot": "a drawing",
    "egy figurát": "a figure",
    "a kék kártyát": "the blue card",
    "egy barátnak": "a friend",
    "egy kicsit": "a little",
    "a parkban": "in the park",
    "a kertben": "in the garden",
    "a teremben": "at the gym",
    "nyolc órát": "eight hours",
    "a kanapén": "on the couch",
    "az ajtóban": "in the doorway",
    "egy projekten": "on a project",
    "a kertet": "the garden",
    "egy hibát": "a mistake",
    "a kódot": "the code",
    "az alkalmazást": "the app",
    "egy hatost": "a six",
    "a kockát": "the die",
    "a hátteret": "the background",
    "hőmérsékletet": "temperature",
    "a tömeget": "the mass",
    "fejben": "mentally",
    "a kiejtést": "pronunciation"
}

PEOPLE = ["I","you","he or she","we","you all","they"]


def explain(verb, k, j):
    inf, base, rows, cues, _ = verb
    word = rows[k][j]
    past = k % 2
    definite = k >= 2
    third, yesterday = FORMS[inf].split("|")
    gloss = yesterday if past else third if j == 2 else base
    if inf == "lenni":
        gloss = (["was","were","was","were","were","were"] if past else
                 ["am","are","is","are","are","are"])[j]
    cue = cues[int(definite)]
    if inf == "csinálni":
        gloss = "made" if past else "makes" if j == 2 else "make"
    if inf == "szeretni":
        gloss = "liked" if past else "likes" if j == 2 else "like"
    meaning = PEOPLE[j]+" "+gloss+" "+CUES[cue]
    if past:
        meaning += " · past"
    stem = rows[0][2].removesuffix("ik")
    if past:
        # The past marker may follow a linking vowel. Split only attested forms.
        stem = rows[1][0][:-2]
    if not word.startswith(stem):
        stem = ""
    split = stem+" + "+word[len(stem):] if stem and stem != word else word
    if past:
        root = rows[0][2].removesuffix("ik")
        if stem.startswith(root) and stem[len(root):] in ("t","tt","ott","ett","ött"):
            split = root+" + "+stem[len(root):]+(" + "+word[len(stem):] if word!=stem else "")
        elif word.startswith(root) and word[len(root):] in ("ott", "ett", "ött"):
            split = root+" + "+word[len(root):]
        if j == 0:
            why = ("The past marker is -t or -tt. After it, -am or -em means “I” in both conjugations. "
                   "Vowel harmony gives írtam but kértem.")
        else:
            why = "The -t or -tt marks past time. "
            if stem and word != stem:
                why += "The ending -"+word[len(stem):]+" here signals “"+PEOPLE[j]+"”."
            else:
                why += "This is the past form for ő. No extra person ending follows the past marker."
    elif inf in ("lenni","menni","jönni"):
        why = "This verb changes its stem. Learn "+word+" as a whole with “"+PEOPLE[j]+"”."
    elif j == 0 and definite:
        why = ("With a definite object, “I” usually takes -om, -em or -öm. "
               "The stem’s vowel pattern selects the version. Compare olvasom, kérem and főzöm.")
    elif j == 0 and word.endswith("m"):
        why = "This is an -ik verb. Its traditional “I” form ends in -m even without a definite object."
    elif j == 0:
        why = "For “I” without a definite object, vowel harmony usually gives -ok, -ek or -ök. Compare írok, kérek and ülök."
    elif not stem:
        why = "The stem changes here. Learn this form as a whole with its subject, “"+PEOPLE[j]+"”."
    elif word == stem and j == 2:
        why = "The bare stem is the present indefinite form for ő (he or she). No extra ending is needed."
    else:
        why = "Here -"+word[len(stem):]+" signals “"+PEOPLE[j]+"”. You can usually leave the pronoun out."
        if j == 1 and not definite and stem.endswith(("s","z")) and word.endswith(("ol","el","öl")):
            why += " After s, sz or z, look for -ol, -el or -öl instead of -sz."
        if definite and stem.endswith(("s","z")) and word[len(stem):].startswith(stem[-1]):
            why += " The j of the ending blends into the last consonant, doubling it."
    if definite:
        reason = f"“{cue}” names a definite object."
    elif cue.startswith("egy ") and cue != "egy kicsit":
        reason = f"“{cue}” introduces an unspecified object. Egy means “a” or “one”."
    else:
        reason = f"“{cue}” gives no definite direct object, so use the indefinite form."
    if len(rows)==4:
        contrast = " ↔ ".join(rows[t][j]+" "+cues[t//2] for t in [past,past+2])
        if rows[past][j]==rows[past+2][j]:
            reason += " The verb looks the same either way here. The object supplies the difference."
    else:
        contrast = rows[0][j]+" (now) ↔ "+rows[1][j]+" (past)"
    return [meaning,split,why,reason,contrast]


def browser_data(verbs):
    notes = [[ [explain(v,k,j) for j in range(6)] for k in range(len(v[2]))] for v in verbs]
    return "const guide = "+json.dumps(notes,ensure_ascii=False,separators=(",",":"))+";\n"


if __name__ == "__main__":
    root = Path(__file__).resolve().parent
    source = (root/"data/verbs.js").read_text(encoding="utf-8-sig")
    verbs = json.JSONDecoder().raw_decode(source.split("=",1)[1].strip())[0]
    (root/"assets/guide.js").write_text(browser_data(verbs),encoding="utf8")
