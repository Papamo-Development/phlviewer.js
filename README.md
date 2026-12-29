# [hlviewer.js](http://skyrim.github.io/hlviewer.js)

HLViewer is a simple to use javascript library for viewing maps  
and playing replays of GoldSrc engine based games entirely in browser.

## Demo ##

You can check out the live demo [here](http://skyrim.github.io/hlviewer.js)

## Screenshot ##

![Screenshot](res/screenshot.jpg)

## Example Usage ##

Download the library from __dist__ directory and include it in your html.
```html
<link rel="stylesheet" href="your/path/to/hlviewer.style">
<script src="your/path/to/hlviewer.min.js"></script>
```
or use a CDN
```html
<link rel="stylesheet" href="https://unpkg.com/hlviewer.js@0.8.3/dist/hlviewer.js.css">
<script src="https://unpkg.com/hlviewer.js@0.8.3/dist/hlviewer.min.js"></script>
```

Create a target element where viewer will later be created.  
Width and height MUST be set.

```html
<div id="hlv-target" style="width:800px; height:600px"></div>
```

This code will initialize the state.

```javascript
var hlv = HLViewer.init('#hlv-target', {
  // paths where files are stored on your server
  paths: {
    base:    '/',
    replays: 'res/replays',
    maps:    'res/maps',
    wads:    'res/wads',
    skies:   'res/skies',
    sounds:  'res/sounds'
  }
})
```

This will load both the replay and the map of that replay (and wad files).

```javascript
hlv.load('some_file.dem')
```

This will only load the map (and wad files).

```javascript
hlv.load('some_file.bsp')
```

## Highlight reels ##

`src/reel/` turns an HLTV demo into a short first-person highlight video of
one player's best plays, plays it in the browser and exports it as an MP4
(H.264 video with AAC sound) through WebCodecs. It is not part of the
`hlviewer.min.js` bundle yet; import it from `src/reel/index.ts`.

```typescript
import { HighlightReel, httpGameFiles } from './src/reel/index.ts'

const reel = await HighlightReel.create({
  demo: await (await fetch('match.dem')).arrayBuffer(),
  // Game file roots, searched in order like the engine: custom content first,
  // then cstrike, then valve.
  files: httpGameFiles(['/content', '/game/cstrike', '/game/valve']),
  width: 1280,
  height: 720,
  // Optional: player: 'steam:…', maxClips: 3, watermark: '1.6 Competitive',
  // viewModels: { 'models/p_custom.mdl': 'models/v_custom.mdl' },
  // hudOverrides: (demoTime) => ({ money: 3200, armor: 100, helmet: true }),
})
document.body.append(reel.canvas)
await reel.drawAt(0)                         // a frame of the reel, by reel time
const mp4 = await reel.exportMp4(60)         // the highlights as a Blob
const part = await reel.exportMp4(60, undefined, undefined, { start: 600, end: 660 }) // a stretch of the match
```

### Picking the plays ###

The demo's kills, rounds and bomb events are scored per player
(`HIGHLIGHT_WEIGHTS` in `highlight-picker.ts`): kills, headshots, knife kills,
opening kills, round-winning kills, quick follow-ups, clutches and multi-kills
(3k, 4k, ace). The match MVP is followed by default and their best plays, up to
three, become clips with a few seconds before the first kill and after the
last.

Rounds come from the game's own messages: objective results such as
`#Target_Bombed` end a round, freeze time stays part of its round, and frags
that land after the round ended (such as players leaving) stay in the round
that ended.

### What is drawn ###

- **First-person view.** The followed player's eye position and view angles,
  the map with its sky box (`gfx/env/<skyname>*.tga`), and every other player
  with their third-person weapon.
- **View model.** The `v_` model next to the player's `p_` model, or one named
  in `viewModels`. It plays the draw, idle and fire animations; fire comes from
  weapon events or, for grenades and custom weapons, from the player's
  third-person shoot animation. Seeking backwards settles it into idle.
  Knife slashes and stabs follow the recorded attack sounds, including the
  lower-pitched swish of a missed secondary attack.
- **Muzzle flashes** from the flash events in the fire animations, on the view
  model and on other players' weapons.
- **CS 1.6 HUD** from the game's `640hud` sprites, at the game's positions:
  health (from the `HLTV` health message spectators receive; red at 25 or
  less), round timer (hidden after the plant), and ammo with the weapon's ammo
  icon. HLTV demos do not record ammo, so it is estimated from shots and
  reloads since the round started. Money and armor show only when
  `hudOverrides` supplies them.
- **Damage arcs** from `640_pain.spr`, in red, at the HL client's positions.
  The demo has each health drop but not the `Damage` message, so the arcs
  point at the enemy aiming closest at the player when they were hit
  (preferring one who just fired). Damage with no likely shooter lights all
  four, as world damage does in the game.
- **Kill feed** with the game's own weapon and headshot icons.
- **Announcements** in the middle of the screen, such as "Terrorists Win!" and
  "The bomb has been planted!", from the demo's `TextMsg` messages. They show
  for three seconds in every view and in exports. `text.announcement(token)`
  translates them; game tokens the viewer has no words for are left out. The
  1.6 Competitive server's round MVP is shown too, when the demo has it.
- **Reel labels:** the player name and clip title in the top left, and a title
  card such as "DOUBLE KILL" at the start of each clip.

### Sound ###

The demo's sounds (`svc_sound`, `spk`/`play` commands and radio sentences
from `sound/sentences.txt`) and gunshots (from weapon events, with the CS 1.6
fire sounds, silenced USP and M4A1 included) are mixed with an
`OfflineAudioContext`. Volume falls off with distance and sounds pan left or
right as heard by the followed player, using GoldSrc's attenuation; a new
sound on the same player and channel cuts the previous one, as in the engine.
The mix is compressed and limited so nothing clips. `reel.audio()` returns the
highlights' sound; `reel.audioRange(start, end)` any stretch of the match.

### Match timeline ###

A round's number follows the score the server sent (12-10 is round 23), so it
starts over when a restart or the end of the warmup resets the score, and so do
the kills and deaths on the observer's HUD. A demo without a score has its
rounds counted.

`reel.timeline()` returns the match for a scrubber: rounds with their winner,
the followed player's kills and deaths (with weapon), bomb plants, defuses and
explosions, and the reel's clips. `reel.drawDemoTime(t)` draws the followed
player's view at any demo time, so a viewer can browse the whole match, not
only the highlights. `timeline-view.ts` draws the track used by the dev page.

Browsers without an AAC encoder (Safari before 26, Firefox, Chromium on Linux)
load `@mediabunny/aac-encoder` when they export. It is a separate file, needs
`'wasm-unsafe-eval'` and `blob:` workers in the page's Content Security Policy,
and is built from FFmpeg; see `licenses/aac-encoder`. Where it cannot run, the
sound is Opus.

## Highlight reel dev page ##

`reel.html` (`src/reel/dev.ts`) loads a demo and plays its reel. Start it with
the game files the demo needs:

```sh
REEL_GAME_DIR="C:/path/to/Half-Life" \
REEL_EXTRA_DIRS="C:/path/to/custom-maps;C:/path/to/custom-models" \
REEL_DEMO_DIRS="C:/path/to/demos" \
npx vite --port 5199
```

- `REEL_GAME_DIR`: a Half-Life folder with `cstrike` and `valve`.
- `REEL_EXTRA_DIRS`: more asset folders, `;`-separated, searched first.
- `REEL_DEMO_DIRS`: folders demos may be opened from by path.

Open `http://localhost:5199/reel.html`, then pick a demo, or pass a large one
by path: `reel.html?demo=C:/path/to/demos/match.dem`.

**Player.** The bar under the video has play/pause, the match track, a clock
and fullscreen.

| Control | Action |
|---|---|
| Click the video, Space or K | Play or pause |
| ← / → | Seek 5 s back or forward |
| ↑ / ↓ | Volume up or down |
| F, or double-click the video | Fullscreen |
| Play highlights | Back to the reel from its start |

**Track.** Rounds are coloured by winner (CT blue, T orange) and grow while
hovered. The followed player's kills show as small orange weapon icons and
their deaths as red ones; bomb events are diamonds. The highlights are
outlined and numbered. Hover for details.

| Track action | Result |
|---|---|
| Click a highlight | Mark that clip |
| Click a round | Mark that round |
| Shift+click the next or previous round | Add it to the marked section |
| Drag | Mark any stretch |
| Esc | Clear the mark |
| Ctrl+scroll | Zoom in around the pointer, down to 10 s |
| Scroll (zoomed in) | Pan |

A marked section is at most 5 minutes. With one marked, playback pauses at
its end and **Export section** exports just that stretch with its sound;
otherwise **Export MP4** exports the highlights.

### Tests ###

```sh
npm test
```

Covers view angles, view model lookup, round extraction, sound and muzzle
flash rules, the ammo estimate and the damage arcs.
