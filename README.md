# Magyarul

Magyarul is a Hungarian practice app for everyday conversations. Introduce yourself, ask for directions, or follow a short story in Hungarian. Each lesson pairs Hungarian lines with English translations you can hide.

[Open the app locally](#run-locally) · [Download Magyarul for Anki](https://github.com/dvonjako/Drew-Magyarul/raw/refs/heads/main/downloads/Magyarul.apkg) · [Print the Christmas conversation sheet](downloads/Karacsony.pdf)

[Open Magyarul](https://dvonjako.github.io/Drew-Magyarul/) · [Mobile preview](assets/preview-390.png)

![Today in dark mode](assets/preview-1280.png)

## Start with Today

Follow eight weeks at your own pace. Start with greetings, introduce yourself and move on to everyday tasks like shopping and finding a train. Each week has four short lessons, two reviews where you switch roles and a speaking challenge. Come back to a session in the same browser to resume it. Missing a date never skips a lesson.

Use Library to explore the full conversations and Read for stories. Seasonal extras are below the everyday shortcuts. The Anki deck keeps its own order and schedule.

## What's included

- 59 conversation units and 14 short readings with comprehension questions
- 60 verbs and 1,236 forms across present and past tense, including definite and indefinite forms where applicable
- Recall, pronoun recognition, gap fills, tense changes and tap-to-reveal tables
- Hungarian MP3 playback for every lesson line, with no installed voice required
- Spaced review for verb drills, saved in this browser when local storage is available

Progress stays in the current browser and origin. A downloaded copy and the hosted site have separate review histories. Anki scheduling is independent. The practice dialogues include fictional details and the translations are examples. The full curriculum has yet to receive independent native-speaker review.

## Numbers

Tap a numeral to hear it, then take a five-question listening quiz. The chart covers 0–100, the hundreds through 1,000 and selected milestones up to a million. See [Catch Budapest](https://www.catchbudapest.com/hungarian-numbers/) and [Omniglot](https://www.omniglot.com/language/numbers/hungarian.htm) for more examples. The Numbers subdeck includes audio on the back. Existing users can set the parent limit to eight new cards to include one daily number, or study Numbers separately.

## One Anki deck

[Download Magyarul.apkg](https://github.com/dvonjako/Drew-Magyarul/raw/refs/heads/main/downloads/Magyarul.apkg) and open it in Anki. Enable deck presets on a first import. Study **Magyarul** for eight new cards per day plus reviews, or expand it to choose a section.

| Section | Cards | Suggested pace |
| --- | ---: | --- |
| Lessons → Conversations | 1,475 | Five lesson cards per day across both sections |
| Lessons → Readings | 350 | Included in the lesson limit |
| Verbs | 1,236 | Two forms per day |
| Numbers | 115 | One number per day |
| Total | 3,176 | Eight per day |

For short sessions, open **Practice** on the site and choose a topic like Talking with family, Work & technology, or Sports & leisure. Try a mixed round or choose one verb. Website practice and Anki reviews are independent.

## Run locally

Download or clone the repository and open `index.html` in a browser. Keep the assets and data folders beside it. No build step, package installation or server is required.

## GitHub Pages

The site uses relative paths and includes a .nojekyll file. To deploy from the repository root, choose **Settings → Pages → Deploy from a branch → main → / (root)** and save. The expected address after deployment is [dvonjako.github.io/Drew-Magyarul](https://dvonjako.github.io/Drew-Magyarul/).

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and navigation |
| `assets/style.css` | Screen and print styles |
| `assets/app.js` | Reader, speech, drills and review scheduling |
| `data/lessons.js` | Ordered lessons, translations and notes |
| `data/verbs.js` | Verb forms, example phrases and labels |
| `downloads/` | Anki packages and printable sheet |

## Verb references

The new forms were cross-checked against Hungarian conjugation tables on Wiktionary. Examples include [mond](https://en.wiktionary.org/wiki/mond#Hungarian), [focizik](https://en.wiktionary.org/wiki/focizik#Hungarian), [dolgozik](https://en.wiktionary.org/wiki/dolgozik#Hungarian) and [javít](https://en.wiktionary.org/wiki/jav%C3%ADt#Hungarian). Example sentences still need native-speaker review.

## Roadmap

- Review Hungarian phrasing and acceptable alternatives with native speakers.
- Add progress export and import across devices.
- Expand practice to noun cases, possession and conditional forms.

### Updating an existing collection

Back up your collection first. Import the updated .apkg into the same profile. If you previously used the two packages, expand **How to import or upgrade** on the site for the three Browse searches. Existing cards keep their original decks until you move them with Change Deck. Choose to update notes only when newer. Leave scheduling import off and keep your own presets on subsequent imports. Check the import summary for unexpected additions. If you edit shared notes, compare them in a separate test profile first. A newer package can overwrite your changes.

The site and GitHub link to the same package. After a curriculum update, copy the tested dist/Magyarul.apkg into downloads/ before publishing. For a newer build, open **Actions → Build Anki decks**, select the successful run for the desired commit and download its artifact. Extract the ZIP before importing. The workflow must first be pushed and run on GitHub.

### Understanding verb endings

In Practice, reveal an answer or choose a table cell. The guide explains the form and lets you compare tense and object choices. On phones it appears below the exercise. The Anki backs include the same notes, and dialogue cards include a neighboring line for speaking practice.

### Building decks locally

Use Python 3.13 in an isolated environment with Anki 25.9.2. From the repository root run

```powershell
python -m pip install anki==25.9.2
python grammar.py
python decks.py
python test_decks.py
```

After intentional content edits, run `python decks.py --record` and review the changes to `data/revisions.json` alongside the curriculum. Run both checks again. Commit the revisions with the edits so repeat builds use the same timestamps. The package in `dist/` is generated locally using disposable collections. CSS edits alone do not trigger the workflow.

The source packages in baseline/ are inputs for the builder. Use the combined download above for study.


## Hungarian audio

Tap ▶ to play a line or tap again to stop. Listen plays a full scene in order. Keep the audio folder beside index.html for offline use. The clips are synthetic speech generated locally with [Piper's Hungarian Imre voice](https://huggingface.co/rhasspy/piper-voices/blob/main/hu/hu_HU/imre/medium/MODEL_CARD). No browser voices, accounts, or speech service are required.

For new lines, install piper-tts==1.9.2 and lameenc. Save hu_HU-imre-medium.onnx and its .onnx.json sidecar as dist/imre.onnx and dist/imre.onnx.json. Run python generate_audio.py and python build_site.py. Commit assets/audio.js and the new MP3s. Existing clips are reused by text hash.

## Short courses and games

Use Grammar to compare place endings or change the person, tense and object of olvasni. Everyday includes time, dates, money and four word groups. Alphabet saves practice marks in the current browser. Games offers Word Match and Suffix Challenge. All four sections share the bundled player. New content lives in data/study.js. After edits run generate_audio.py before build_site.py. Standalone number pronunciation overrides in generate_audio.py also determine the media filenames used by Anki.

## Exploring endings

Today, Practice and Grammar stay in the header. Explore opens the library, reading, numbers, alphabet, everyday topics and games. In Grammar, change the owner, the number of owned items and the case independently. Use the ending index to compare -am on nouns and verbs. These are curated examples, not a rule for every Hungarian word. The verb explorer uses the course’s present and past paradigms.

## Speaking and levels

Open Change level on Today and choose any level, pick either week and open a day. Completing a day advances the recommendation from there. These four groups describe course topics, not proficiency certificates. Nothing is locked.

The microphone beside an answer inserts editable Hungarian text on supported browsers. Grant microphone access when prompted. Correct the text, then check your answer. Explore is a dedicated page for self-directed study, games and the Anki download. Matching text is not a pronunciation grade. Recognition can depend on the browser, language, internet access and permissions. The browser may send audio to a speech service. Magyarul does not store recordings or transcripts. Use HTTPS for the best chance of support. The bundled playback and text drills work separately.
