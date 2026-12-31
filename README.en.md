<img src="docs/readme/banner_en.jpg" width="100%" alt="ai-my-composer — My Own Composer, a music game that learns your taste. Solo personal project, Dec 2026, built with an AI coding tool (Claude), web game. 84% taste hits (12 simulated listeners, 100 picks), 8 genres (from lo-fi to electronic, mixable), no server (composes and plays in the browser)">

<div align="center">

![JavaScript](https://img.shields.io/badge/JavaScript-no_framework-F7DF1E?logo=javascript&logoColor=black) ![WebAssembly](https://img.shields.io/badge/WebAssembly-C_synthesizer-654FF0?logo=webassembly&logoColor=white) ![Web Audio](https://img.shields.io/badge/Web_Audio-playback-555555) ![Canvas](https://img.shields.io/badge/Canvas-2D-E34F26?logo=html5&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-23_automated_tests-339933?logo=nodedotjs&logoColor=white) ![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-deployed-222222?logo=github&logoColor=white)

**Play it → [moriochoradio.github.io/ai-my-composer](https://moriochoradio.github.io/ai-my-composer/)**

[한국어](README.md) | **English**

</div>

> [!IMPORTANT]
> A solo personal project that puts music and AI together. The code and docs were made with an AI coding tool (Claude); what I did and what AI did are listed [below](#work-split-with-ai). What the AI learns is the taste of the person picking. Musical knowledge such as chord progressions and drum patterns was given to it from the start. The game's interface is in Korean.

## At a glance

<table>
<tr><th width="130" align="left">Intent</th><td>Make a game where you only listen to two clips and pick one, and an AI learns your taste and writes songs for you</td></tr>
<tr><th align="left">Period · Team</th><td>30 – 31 Dec 2026 · solo (13 commits before this README rewrite)</td></tr>
<tr><th align="left">Stack</th><td>JavaScript (no framework) · a synthesizer in C compiled to WebAssembly · Web Audio · Web Worker · Canvas 2D · Node.js built-in test runner · GitHub Pages</td></tr>
<tr><th align="left">My role</th><td><b>Decided to make a game that combines music and AI and chose this one from the AI's proposals, set the eight genres, created the public repository and deployed it on GitHub Pages</b></td></tr>
<tr><th align="left">Key results</th><td>After 100 picks each by 12 simulated listeners with fixed tastes, it names the clip they would prefer out of two unheard ones <b>84%</b> of the time (3 runs per listener; just counting winning genres gives 68%)<br>A requested song ranks in the middle (<b>50</b>) of randomly written ones at first, <b>93</b> after 25 picks and <b>98</b> after 100 (100 is best, 2 runs per listener)<br><b>16 automated tests</b> that need no install pass (run on 2026-12-31)</td></tr>
</table>

<p align="center">
<a href="#1-why-i-built-it">Why I built it</a> ·
<a href="#2-what-it-does">What it does</a> ·
<a href="#3-how-i-built-it">How I built it</a> ·
<a href="#4-results-and-limits">Results and limits</a> ·
<a href="#5-review">Review</a> ·
<a href="#code-and-running-it">Code and running it</a>
</p>

## 1. Why I built it

It started from wanting a game that combines music and AI. Instead of ordering a song in words, you only listen and pick, and the game takes on the three points below.

| Problem | Today | This project |
|---|---|---|
| **Describing&nbsp;taste** | Ordering a song in text means putting the sound you want into words | You only pick the better of two clips. The AI then writes down in words what it learned |
| **Changing&nbsp;one&nbsp;part** | Regenerating a whole song also changes the parts you liked | Lock the drums, bass, chords or melody you like and rewrite the rest |
| **Outside&nbsp;services** | If a server makes the song, you need a connection or an account, and your history is kept elsewhere | Composing, sound and learning are all computed in the browser. What it learned and your album stay in that browser |

## 2. What it does

You listen to two clips of a little over ten seconds and pick the better one. Paper dots from the picked clip fly over and become the composer's body, so its colors show what music you have been picking. You can ask for a full song of 2 to 3 minutes at any time.

<img src="docs/readme/screens_en.jpg" width="100%" alt="Three game screens (UI in Korean). 1 Picking between two clips: the 8-bit clip on top was picked and the composer asks what was good, with buttons for drums, bass, chords, melody and mood. 2 Coming back: the composer greets you, says it remembers all 6 picks, and offers a button to continue. 3 The score of one song: melody, chords, bass and drums from top to bottom, where the pink chords and the blue rest come from different genres">

<p align="center"><sub>1 and 2 are real browser captures (2 is the deployed page on 2026-12-31); 3 is a score drawn by the game's own drawing code.</sub></p>

| User | What they can do |
|---|---|
| **Someone teaching their taste** | Pick one of two clips, and press once more on what was good about it to teach faster. They can also say neither was good |
| **Someone asking for a song** | Get a song of 2 to 3 minutes or 30 seconds, choose between the usual and the unexpected, and lock parts for a rewrite. Pressing at a good moment makes the composer vary that melody in later songs |
| **Someone collecting** | Keep an album and save as WAV, MP3 or MIDI, name a genre mix, and read composer's notes such as "you like dark chords in slow songs" |

<details><summary>Controls</summary>Press 1 and 2 to hear the clips, Enter to pick the one you just heard, and Space to stop. On a phone, tap the buttons. There may be no sound if the phone is on silent.</details>

## 3. How I built it

One song is set by more than fifty choices such as tempo, chords, melody, drums and instruments. With each pick the game works out which choices were liked, and uses that to decide the next two clips and any song you ask for.

```mermaid
flowchart LR
    R[Chosen from proposals<br/>eight genres set] --> A[Genre material<br/>chords · drums · instruments]
    A --> B[Write two clips<br/>the pair that teaches most]
    B --> C[A person picks<br/>and says what was good]
    C --> D[Taste model<br/>Gaussian process]
    D --> B
    D --> E[Write one song<br/>best of several drafts]
    E --> F[Make the sound<br/>synthesizer in C]
    F --> G[Listen and save<br/>WAV · MP3 · MIDI]
    F --> P[Deploy<br/>GitHub Pages]
    classDef mine fill:#FFFFFF,stroke:#C8322B,stroke-width:3px,color:#C8322B
    classDef plain fill:#FFFFFF,stroke:#9AA0A8,stroke-width:1px,color:#2B3038
    class R,P mine
    class A,B,C,D,E,F,G plain
```

<p align="center"><sub>Thick red border = steps I decided or did · gray = parts made with the AI coding tool (Claude)</sub></p>

**How it learns.** "This one is better" is treated as a gap between two hidden scores, and a Gaussian process that learns from comparisons alone was written directly in JavaScript. For each song it looks at 24 ingredients, 6 instruments and the genre mix. The model also knows what it is unsure of, so it brings the two clips whose answer would teach it the most. One time in six it mixes in a song far from your habits.

**Help built in.** Scales, chord progressions, drum patterns, instrument sounds and genre averages were given as tables. Melodies are written by rule several times and the one with the fewest harsh notes is kept; that scoring rule was given too. It chooses from 2 at first and from 26 after 100 picks.

### Work split with AI

| | Work |
|---|---|
| **AI&nbsp;coding&nbsp;tool** | Proposing game ideas, designing the rules, the synthesizer and composing rules, the taste model, the screens, the simulated listeners and measurements, automated tests, pictures and docs, and this README rewrite. All 13 commits carry a Claude co-author line |
| **Me** | Decided to make a game that combines music and AI, chose this one from the proposals, set the genres (lo-fi, 8-bit, synth-pop, house, techno, ambient, phonk, electronic), created the public repository, and turned on GitHub Pages to deploy it |

<table>
<tr><th width="90" align="left">Situation</th><td>In some songs a long melody note clashed with the chord by a semitone. The maker (the AI) cannot hear sound, so it measured the length of the clashes in the score: an average of 2.5 beats per lo-fi clip in the picking screen.</td></tr>
<tr><th align="left">Action</th><td>Commit <code>dec949e</code> made the chord give way at those spots and added an automated test that checks the clashes do not come back.</td></tr>
<tr><th align="left">Result</th><td>Measured again on 120 songs per genre, clashes in a lo-fi clip went from <b>2.5 beats to under 0.3</b>.</td></tr>
</table>

## 4. Results and limits

The numbers are those in the [measurement record](docs/results.md) (in Korean); the first four rows were run again with the repository's tools on 2026-12-31 and gave the same values.

| Item | Result |
|---|---|
| Guessing&nbsp;taste | Names the preferred clip out of two unheard ones 66% of the time after 5 picks, 74% after 20 and **84% after 100** (chance is 50%, 12 simulated listeners × 3 runs) |
| Within&nbsp;one&nbsp;genre | Still **78%** after 100 picks when both clips share a genre. Just counting winning genres gives 56% (same setup) |
| Rank&nbsp;of&nbsp;requested&nbsp;songs | Lined up with 400 randomly written songs: 50 at 0 picks, 83 at 10, 93 at 25, 97 at 50, **98 at 100** (100 is best, 12 listeners × 2 runs, average of six songs each time) |
| Composer's&nbsp;notes | After 100 picks, all 19 statements marked "sure" were right, and 35 of 39 marked "I think so" (counting only statements that can be checked by number) |
| Genre&nbsp;contrast | Guessing the genre from measured sound alone got 95 of 96 songs (compared only among songs this game wrote) |
| Automated&nbsp;tests | `node --test`: 10 music and 6 taste tests, **16 pass** (Node 22, 2026-12-31). The 7 page tests need an install and were not run for this rewrite |

> [!WARNING]
> **Limits** — It has not been measured with real people's taste yet. Of the simulated listeners, six have tastes written in advance and six have random ones, and a taste that ties two things together, such as "dark when slow, bright when fast", stayed at 63% even after 20 picks. The maker cannot hear sound and set loudness, pitch and tone by measurement, so whether it sounds good is for human ears to decide. Melodies are only checked against twenty famous public-domain tunes, so chance similarity to recent songs is unknown. It has not been checked on a real phone or in Safari on iPhone.

## 5. Review

Learning from comparisons alone clearly beat counting winning genres on the simulated listeners. The hit record on screen stays low, at 59 – 65% even after 100 picks, because the game deliberately brings the two clips it is most unsure about, so it does not mean the same thing as the 84% in the table.

**If I did it again**, I would first measure the hit rate and how much people like the songs with real people, and check how long writing a song takes on a real phone.

## Code and running it

| Location | Contents |
|---|---|
| [`src/synth.c`](src/synth.c) | Synthesizer, drums and effects. [`src/kernel.js`](src/kernel.js) holds it compiled to WebAssembly |
| [`src/taste.js`](src/taste.js) · [`src/mind.js`](src/mind.js) | Taste model and choosing the next two clips, writing a song, putting what it learned into words |
| [`src/genres.js`](src/genres.js) · [`src/composer.js`](src/composer.js) | Habits of the eight genres, turning choices into a score |
| [`tests/`](tests) · [`tools/`](tools) | 23 automated tests, simulated listeners and measuring tools |

```bash
git clone https://github.com/MoriochoRadio/ai-my-composer.git
cd ai-my-composer
python3 -m http.server                                      # then http://localhost:8000
node --test tests/music.test.cjs tests/taste.test.cjs       # 16 tests that need no install
```

Playing needs only a browser; there is nothing to install or build and no key. It uses a Web Worker, so double-clicking `index.html` does not open it. To run the page tests as well, use `npm install` and then `npm test`.

## More

| Document | Contents |
|---|---|
| [Measurement&nbsp;record](docs/results.md) | Hit rates by number of picks, sound fixes made by measuring, help given to the composer, what was not measured (in Korean) |
| [Development&nbsp;guide](docs/development.md) | File descriptions, the taste model in detail, commands to measure again (in Korean) |
| [Project&nbsp;notes](docs/프로젝트_기록.md) | The entire previous README (in Korean) |

<sub>No recorded sounds and no outside AI service · saving MP3 uses lamejs (LGPL-3.0), a port of [LAME](https://lame.sourceforge.net); the Gasoek One and SUIT fonts (OFL) are included as subsets · code [MIT License](LICENSE) · third-party [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES.md)</sub>
