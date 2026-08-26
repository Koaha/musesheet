# musesheet

Piano practice pages for arrangements I am learning.

Each page is a single self-contained HTML file. No network requests, no fonts
to load, audio synthesized in the browser. Open one on a phone at the piano
and it works with the wifi off.

## Live site

https://koaha.github.io/musesheet/

## Contents

### Celestial Symphony (Black Myth: Wukong)

The white-key edition, transposed to A minor so every note falls on a white
key. 43 bars, 4/4, quarter note = 70. All 43 bars are drilled across 34
exercises, both hands on one grid, with the count written on every attack.
The sections can be reordered and the whole piece played back at your own
tempo.

Practice page:
https://koaha.github.io/musesheet/Wukong/wukong-white-keys.html

MIDI files, format 1, separate tracks for each hand:

- Wukong/midi/wukong-white-keys.mid, chords as printed
- Wukong/midi/wukong-white-keys-rolls.mid, with rolled chords
- Wukong/midi/wukong-white-keys-acbd.mid, sections in A C B D E F order

### Celestial Symphony, the 1986 original (Journey to the West)

The score the Wukong arrangement is built from. Written as a piano duet for
four hands; this version reduces it to one player, upper part to the right
hand and lower to the left. 65 bars, 4/4, quarter note = 100. All 65 bars are
drilled across 31 exercises, both hands on one grid. Twenty-eight B flats in
bars 42 to 56 are lowered to A so the whole piece sits on white keys.

Practice page:
https://koaha.github.io/musesheet/Wukong/celestial-symphony-solo.html

## Repository layout

    index.html              library index, links to every page
    <Song>/<page>.html      the practice page
    <Song>/midi/            MIDI generated from that page
    <Song>/sheets/          source scores, not tracked in git

## Adding a score

Add one object to the SCORES array at the bottom of index.html. The fields
are title, en, tag, facts, note and files. The header count updates itself.

## Note on sources

Source scores are not included in this repository. Only the practice pages
and the MIDI generated from them are tracked.
