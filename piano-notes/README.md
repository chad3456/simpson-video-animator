# Piano notes for any song

A static web app that turns a song into the keys to press on a piano or Casio keyboard.

Open `index.html` from any static host (the repo's Vercel deploy serves it at `/piano-notes/`).
No build step and no API keys are needed.

## Ways in

| Input | How it works | Exact? |
| --- | --- | --- |
| Song name | Starter library first, then the iTunes Search API for title, artist and a 30-second preview | Library songs are exact |
| Spotify, YouTube, Apple Music or Genius link | oEmbed / lookup turns the link into a title, then the same search | as above |
| Typed notes or sargam | `C4 D#4 Bb3:2 r`, or `Sa Re(k) Ga Ma(t) Pa Sa' .Ni` | Exact |
| MIDI file | Read with @tonejs/midi; the top note of the chosen track is kept | Exact |
| Audio file or preview | Spotify's Basic Pitch model (Apache-2.0) in the browser, then a melody line is picked out | Estimated |
| Humming (microphone) | YIN pitch tracker | Estimated |

Estimated notes can be fixed with **Edit notes** and saved to **My songs** (kept in the browser, with Export / Import as JSON).

## Output

- A lit keyboard for 32 to 88 keys, with key numbers counted from the left (on a 61-key Casio, middle C is key 25).
- Notes as letters, letters with octave, sargam (Sa can be any key) or key numbers.
- Transpose, "Easiest key" (fewest black keys), auto octave fit, playback with speed, and a Practice mode that waits for the right key from the screen, the computer keyboard (A W S E D F T G Y H U J K) or a USB keyboard through Web MIDI.

## Limits

Spotify, Genius and Apple publish titles, lyrics pages and previews but not notes, so notes for a song
not in the library come from listening to its preview. That works well for a clear lead line and is rough
for busy mixes. Only the first 30 seconds are available from previews; upload the full audio for more.

## Files

- `js/notes.js`: note names, sargam, parsing, transposing.
- `js/library.js`: the starter library (public-domain melodies, written out by hand).
- `js/sources.js`: iTunes search, link reading, optional Genius token.
- `js/transcribe.js`: audio decoding, Basic Pitch, melody line, YIN, MIDI reading, beat rounding.
- `js/app.js`: the page.
- `model/`: Basic Pitch model weights from spotify/basic-pitch-ts (Apache-2.0, see `model/LICENSE`).
