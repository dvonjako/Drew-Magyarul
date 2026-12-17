# Project handoff

The goal is spontaneous family conversation and eventually reading books and watching TV in Hungarian. Keep the focus on speaking aloud, with self-assessment and no microphone requirement. Retain the offline reader and separate Anki workflow.

Today opens the Christmas sheet, Learn covers conversations, Read covers stories and Practice covers drills. The theme follows the system until overridden. Reading positions use course and read in local storage. Keep short sessions easy to start.

## Data and compatibility

Each lesson contains a title, 15 Hungarian and English pairs, and a note. The first five pairs are vocabulary and the last ten form the scene. Christmas shortcuts reference specific lesson and line positions.

Verb rows use the pronoun order én, te, ő, mi, ti, ők. The four row types are present indefinite, past indefinite, present definite and past definite. Some verbs have only indefinite rows. The local storage key magyarulVerbs1 uses numeric indices. Preserve ordering or migrate progress before changing indices.

The Anki packages are independent snapshots. Site edits do not update them automatically. Preserve existing note identities when updating decks.

## Smoke test before release

Open the Christmas sheet, check both translation toggles and the final lesson, try all five verb modes, and verify that review ratings survive a reload. Check a narrow screen and print preview. Test relative paths under the repository subdirectory.

## December 16 implementation checkpoint

The original packages in baseline/ remain immutable inputs. The site serves downloads/. The single Magyarul.apkg contains Lessons (Conversations and Readings) and Verbs. There are 60 verbs and 1,236 forms. Keep topic indices in assets/app.js aligned with the append-only verb list. The upgrade searches in index.html were checked against the old 564-card version. The builder imports each into a temporary profile and exports without scheduling. It never reads the user profile. Keep the JSON arrays at the start of lessons.js and verbs.js. Lesson pairs carry their original GUIDs after the translations. The archived note-ids.json determines each original direction. Verb entries include cues and a parallel GUID matrix. Keep IDs attached when editing. For a new production note use a fresh Anki GUID once and retain it. New lesson GUIDs default to English-to-Hungarian. Keep existing verb indices fixed for browser progress.

Local checks passed for unchanged fields, correction, addition, repeated import and real review history in disposable profiles. Edge loaded lesson and verb options at desktop and phone window sizes offline. GitHub Actions has not run yet.

Next implement progress backup and validated restore, including an export helper for the standalone HTML origin. Refresh assets/preview-*.png after major UI changes. For an optional desktop updater, preview differences against the last imported fields, skip local conflicts by default and require confirmation before applying changes. Never open the live collection without permission. No publication or license decision yet.

## Everyday edition

The Today page opens introductions, with Christmas still in the navigation. The desktop Practice guide sits beside the drill and moves below it on narrow screens. Update grammar.py for new verbs and example phrases. Run python grammar.py before recording the Anki revisions. Keep the generated assets/guide.js in sync. Original GUIDs and ordering remain in use.

## Eight-week path

Today follows assets/path.js. Lesson references are one-based and turn offsets start at 5. Days are self-paced sessions. Completion and the last unfinished step use magyarulDaily1 and dailyResume. The Library and independent Anki schedule still use the original data. The optional seasonal sheet is under Seasonal extras. The home illustration is assets/city.svg.

## Numbers

data/numbers.js supplies numeral, Hungarian word, teaching hint and stable GUID. Run generate_audio.py before rebuilding the deck when adding words. The Numbers subdeck embeds the same MP3s used by the listening quiz. Default daily limits are 5 lessons, 1 number and 2 verbs. Test new imports and upgrades in disposable profiles.
