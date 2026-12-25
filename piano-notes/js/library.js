// Starter library: public-domain melodies, written out by hand note by note.
// Each "notes" string uses the same format people can paste into the app:
// NOTE+OCTAVE, then :beats when a note is not one beat long, r for a rest.

export const LIBRARY = [
  {
    id: 'jingle-bells', title: 'Jingle Bells', artist: 'James Lord Pierpont, 1857', bpm: 120,
    tags: 'christmas carol',
    notes: `E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:0.5 E4:4
F4 F4 F4:1.5 F4:0.5 F4 E4 E4 E4:0.5 E4:0.5 E4 D4 D4 E4 D4:2 G4:2
E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:0.5 E4:4
F4 F4 F4:1.5 F4:0.5 F4 E4 E4 E4:0.5 E4:0.5 G4 G4 F4 D4 C4:4`,
  },
  {
    id: 'silent-night', title: 'Silent Night', artist: 'Franz Gruber, 1818', bpm: 150,
    tags: 'christmas carol stille nacht',
    notes: `G4:1.5 A4:0.5 G4 E4:3 G4:1.5 A4:0.5 G4 E4:3
D5:2 D5 B4:3 C5:2 C5 G4:3
A4:2 A4 C5:1.5 B4:0.5 A4 G4:1.5 A4:0.5 G4 E4:3
A4:2 A4 C5:1.5 B4:0.5 A4 G4:1.5 A4:0.5 G4 E4:3
D5:2 D5 F5:1.5 D5:0.5 B4 C5:3 E5:3
C5 G4 E4 G4:1.5 F4:0.5 D4 C4:6`,
  },
  {
    id: 'we-wish-you', title: 'We Wish You a Merry Christmas', artist: 'Traditional English', bpm: 140,
    tags: 'christmas carol',
    notes: `G4 C5 C5:0.5 D5:0.5 C5:0.5 B4:0.5 A4 A4 A4
D5 D5:0.5 E5:0.5 D5:0.5 C5:0.5 B4 G4 G4
E5 E5:0.5 F5:0.5 E5:0.5 D5:0.5 C5 A4 G4:0.5 G4:0.5 A4 D5 B4 C5:2`,
  },
  {
    id: 'joy-to-the-world', title: 'Joy to the World', artist: 'Lowell Mason, 1839', bpm: 110,
    tags: 'christmas carol',
    notes: `C5:2 B4:1.5 A4:0.5 G4:3 F4 E4:2 D4:2 C4:3
G4 A4:3 A4 B4:3 B4 C5:4
C5 C5 B4 A4 G4 G4:1.5 F4:0.5 E4 C5 C5 B4 A4 G4 G4:1.5 F4:0.5 E4
E4 E4 E4 E4 E4:0.5 F4:0.5 G4:3 F4:0.5 E4:0.5 D4 D4 D4 D4:0.5 E4:0.5 F4:3
E4:0.5 D4:0.5 C4 C5:2 A4 G4:1.5 F4:0.5 E4 F4 E4:2 D4:2 C4:4`,
  },
  {
    id: 'deck-the-halls', title: 'Deck the Halls', artist: 'Traditional Welsh', bpm: 130,
    tags: 'christmas carol',
    notes: `G4:1.5 F4:0.5 E4 D4 C4 D4 E4 C4 D4:0.5 E4:0.5 F4:0.5 D4:0.5 E4:1.5 D4:0.5 C4 B3 C4:2
G4:1.5 F4:0.5 E4 D4 C4 D4 E4 C4 D4:0.5 E4:0.5 F4:0.5 D4:0.5 E4:1.5 D4:0.5 C4 B3 C4:2
D4:1.5 E4:0.5 F4 D4 E4:1.5 F4:0.5 G4 D4 E4:0.5 F#4:0.5 G4 A4:0.5 B4:0.5 C5 B4 A4 G4:2
G4:1.5 F4:0.5 E4 D4 C4 D4 E4 C4 A4:0.5 A4:0.5 A4:0.5 A4:0.5 G4:1.5 F4:0.5 E4 D4 C4:2`,
  },
  {
    id: 'twinkle', title: 'Twinkle Twinkle Little Star', artist: 'Traditional French', bpm: 100,
    tags: 'nursery kids',
    notes: `C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2
G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2
C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2`,
  },
  {
    id: 'happy-birthday', title: 'Happy Birthday to You', artist: 'Mildred and Patty Hill', bpm: 100,
    tags: 'birthday party',
    notes: `G4:0.75 G4:0.25 A4 G4 C5 B4:2 G4:0.75 G4:0.25 A4 G4 D5 C5:2
G4:0.75 G4:0.25 G5 E5 C5 B4 A4:2 F5:0.75 F5:0.25 E5 C5 D5 C5:2`,
  },
  {
    id: 'ode-to-joy', title: 'Ode to Joy', artist: 'Ludwig van Beethoven, 1824', bpm: 120,
    tags: 'classical symphony 9',
    notes: `E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2
E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2
D4 D4 E4 C4 D4 E4:0.5 F4:0.5 E4 C4 D4 E4:0.5 F4:0.5 E4 D4 C4 D4 G3:2
E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2`,
  },
  {
    id: 'fur-elise', title: 'Für Elise (opening)', artist: 'Ludwig van Beethoven, 1810', bpm: 150,
    tags: 'classical piano',
    notes: `E5:0.5 D#5:0.5 E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4:1.5
C4:0.5 E4:0.5 A4:0.5 B4:1.5 E4:0.5 G#4:0.5 B4:0.5 C5:1.5
E4:0.5 E5:0.5 D#5:0.5 E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4:1.5
C4:0.5 E4:0.5 A4:0.5 B4:1.5 E4:0.5 C5:0.5 B4:0.5 A4:2`,
  },
  {
    id: 'mary-lamb', title: 'Mary Had a Little Lamb', artist: 'Traditional American', bpm: 110,
    tags: 'nursery kids',
    notes: `E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2
E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:4`,
  },
  {
    id: 'frere-jacques', title: 'Frère Jacques', artist: 'Traditional French', bpm: 110,
    tags: 'nursery round are you sleeping',
    notes: `C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2
G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4
C4 G3 C4:2 C4 G3 C4:2`,
  },
  {
    id: 'row-your-boat', title: 'Row, Row, Row Your Boat', artist: 'Traditional', bpm: 100,
    tags: 'nursery round',
    notes: `C4:1.5 C4:1.5 C4 D4:0.5 E4:1.5 E4 D4:0.5 E4 F4:0.5 G4:3
C5:0.5 C5:0.5 C5:0.5 G4:0.5 G4:0.5 G4:0.5 E4:0.5 E4:0.5 E4:0.5 C4:0.5 C4:0.5 C4:0.5
G4 F4:0.5 E4 D4:0.5 C4:3`,
  },
  {
    id: 'london-bridge', title: 'London Bridge Is Falling Down', artist: 'Traditional English', bpm: 110,
    tags: 'nursery kids',
    notes: `G4:1.5 A4:0.5 G4 F4 E4 F4 G4:2 D4 E4 F4:2 E4 F4 G4:2
G4:1.5 A4:0.5 G4 F4 E4 F4 G4:2 D4:2 G4 E4 C4:2`,
  },
  {
    id: 'auld-lang-syne', title: 'Auld Lang Syne', artist: 'Traditional Scottish', bpm: 90,
    tags: 'new year',
    notes: `G3 C4:1.5 C4:0.5 C4 E4 D4:1.5 C4:0.5 D4 E4:0.5 D4:0.5 C4:1.5 C4:0.5 E4 G4 A4:3
A4 G4:1.5 E4:0.5 E4 C4 D4:1.5 C4:0.5 D4 E4:0.5 D4:0.5 C4:1.5 A3:0.5 A3 G3 C4:3`,
  },
];
