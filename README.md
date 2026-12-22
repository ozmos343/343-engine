# 343·eternity engine (343·E²)

[![License: WTFPL](https://img.shields.io/badge/License-WTFPL-brightgreen.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-success.svg)]()
[![WebGL](https://img.shields.io/badge/Render-WebGL%201.0%20%2F%20GLSL-red.svg)]()
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20Linux%20%7C%20Browser-purple.svg)]()

the **343·Eternity Engine** (or **343·E²** for short) is a pure, dependency-free interactive WebGL living wallpaper engine, glitch-art synthesizer, and algorithmic VJ studio for datamoshing your own image archives into generative feedback loops. your pictures, fed into a machine that politely refuses to leave them intact.

live at https://343.casuconsulto.click/ — bring your own images (see step zero below); nothing personal ships in this repo.

![Preview](preview.jpg)

> [!IMPORTANT]
> ### step zero: feed the engine your own images!
> the engine **requires source images to datamosh**. it cannot mosh a void; we checked, the void just sits there. this repository deliberately ships with zero personal images so your clone is clean, lightweight, and completely yours.
> 
> if you start it without images, you'll see the procedural fallback pattern reminding you to feed it — the engine equivalent of a cat sitting by an empty bowl.
> 
> **how to load images:**
> - **in-browser drag & drop:** just drag 1 to 100+ `.jpg`, `.jpeg`, `.png`, or `.webp` files directly onto the browser window at any time. it loads them into the decks immediately and saves them.
> - **folder drop:** toss your image collection into the `images/` directory. `server.js` auto-indexes them on the fly.
> 
> *the higher the contrast, color variety, and resolution of your source images, the more spectacular the codec tears, pixel-sort waterfalls, and ASCII glyph overlays will look! garbage in, gorgeous garbage out.*

---

## highlights, or: the arsenal

- **zero runtime dependencies:** pure vanilla ES6+ and WebGL GLSL shaders on the client. native Node.js HTTP server on the backend. no npm installs or build steps needed — the dependency tree is a stump.
- **real-time codec datamosh:** dual ping-pong Framebuffer Objects (FBO) simulate I-frame dropouts, motion vector bleed, and persistent frame displacement. the frames forget where they live, continuously.
- **Glitché-inspired ASCII typography atlas:** dynamic in-memory bitmap glyph atlas with multiple rendering modes:
  - *grid vs freeform fluid drift:* characters break free from strict cell geometry and flow with visual velocity. typography, but it has somewhere to be.
  - *tone focus masking:* target character generation strictly to shadow contours, specular highlights, or full dynamic range.
  - *Glitché-inspired color palettes:* native image sampling, obsidian/cyan contours, amber bloom, electric cyan, and retro monochrome.
  - *interactive glyph shatter:* moving the mouse or clicking radially fragments ASCII cells off the grid with dynamic zoom. poke the letters, they scatter.
- **glitch effect suites & paint brushes** (28 effect keys in the embed protocol; headline suites include):
  - `RGB Split / Chromatic Aberration`
  - `Scanline Tear & H-SYNC Jitter`
  - `JPEG Macroblock DCT Corruption`
  - `Bayer Matrix Dither (2-bit & 4-bit)`
  - `Directional Pixel Sorting (Horizontal & Vertical)`
  - `VHS Head-Drop Magnetic Tracking Drift`
  - `CRT Barrel Warp, Scanlines & Vignette`
  - `Bitcrush Mosaic Collapse`
  - `Slit-Scan Time-Warp Spiral Ribbon`
- **effect-specific click detonations:** clicking anywhere detonates unique visual shockwaves tailored to the active effect (e.g. black hole swirl for smear, flashbang reveal for X-ray, typography supernova for ASCII). every click is a small, curated apocalypse.
- **interactive mouse smear & symmetry:** paint real-time datamosh fluid smears directly onto the canvas with customizable radius and strength, plus an optional symmetry mirror (`OFF`, `VERTICAL`, `HORIZONTAL`, `QUAD 4-WAY`).
- **live VJ DSL orchestrator & recorder:** code time-stamped visual choreography scenes in a simple declarative script format, or hit `[REC]` to capture live mouse, fader, and effect performance as reusable scripts. choreograph the chaos, or record yourself improvising it and call that choreography.
- **native Windows desktop wallpaper:** includes a standalone PowerShell + Win32 script (`desktop-wallpaper-injector.ps1`) that pins the engine directly behind desktop icons using the Windows `WorkerW` / `Progman` interface (no third-party paywalled software required). your icons, floating on a melting ocean.
- **Linux Wayland Hyprland layer-shell:** run natively as a Wayland background window using `start-hyprland-wallpaper.py` (WebKit2GTK + gtk-layer-shell).

---

## quick start

### 1. run in browser (local web studio)

no package installation required. requires [Node.js](https://nodejs.org/):

```bash
# Start local server on port 3000
node server.js
```

open your browser to:
```
http://localhost:3000
```

### 2. run as native Windows desktop wallpaper

double-click or run:
```cmd
start-desktop-background.bat
```
this launches a lightweight borderless client and attaches it directly behind your Windows desktop icons.

to stop the background and restore your standard desktop (coward's way out, no judgment):
```cmd
stop-desktop-background.bat
```

### 3. run on Linux (Hyprland / Wayland layer-shell)

ensure GTK 3, WebKit2GTK, and `gtk-layer-shell` are installed, then run:
```bash
python3 start-hyprland-wallpaper.py
```

### 4. remote public sharing (no accounts needed)

to share your studio session with a friend or test on a mobile device over HTTPS, start the server on the port the tunnel script expects (3434), then run the script — it opens an SSH tunnel via localhost.run and prints a public URL:
```bash
PORT=3434 node server.js   # in one terminal
bash share-public-url.sh   # in another
```

---

## embed — chrome-less visualizer

this is the form other sites embed in an iframe as an audio visualizer — notably la.playa, the casuconsulto music player. embedders drive it with the URL parameters and `postMessage` protocol below.

`embed.html` is the same engine with no studio chrome: the same DOM ids as
`index.html` (bootstrap wires them without null checks, so the DOM must
stay in sync), CSS hiding `#studio-shell` + `#btn-hud-toggle`, mouse off
and auto-VJ on by default. It takes its audio from the embedding page
over `postMessage` — it never opens the mic itself.

```
https://343.casuconsulto.click/embed/
https://343.casuconsulto.click/embed/?autovj=0&fx=ascii,chroma&gain=1.2
```

URL params (all optional; embed defaults in brackets):

| param | values | default |
| :--- | :--- | :--- |
| `embed` | `1` | on in `embed.html`, off in `index.html` |
| `autovj` | `1` / `0` | `1` |
| `vjmode` | `loop` / `playlist` / `generative` | `generative` (overrides `autovj`) |
| `scene` | `cyberpunk` / `vhs_ghost` / `glitchstorm` / `canibus_flow` | — |
| `fx` | comma list of effect keys (e.g. `ascii,chroma`), or `all` | `all` |
| `gain` (`sensitivity` is an alias) | `0.05`–`2.5` | `0.6` |
| `mosh` | `0`–`1` | `0.2` |
| `mouse` | `off` / `smear` / `xray` / `ripple` / `brush-*` | `off` |
| `speed` | `0.1`–`3` | `1.0` |
| `lfo` | `1` / `0` | `1` |
| `images` | `343` (v1: bundled manifest only) | `343` |

postMessage (embedder → iframe, `{type:'343-viz', ...}`; origins
`*.casuconsulto.click` and `*.vercel.app` only):

| message | effect |
| :--- | :--- |
| `{cmd:'audio', data:<uint8array 128 bins>}` | frequency bins (~30fps); the engine runs its mic-path band math + beat detection on them. No frame in 1.5s decays to silence. |
| `{cmd:'set', ...}` | runtime option changes, same keys as the URL params |
| `{cmd:'burst'}` | fire a mosh burst |
| `{cmd:'pause'}` / `{cmd:'resume'}` | suspend / resume the render loop |

The iframe posts back `{type:'343-viz', event:'ready', fx:[...], scenes:[...]}`
on boot and `{event:'error', message}` if boot fails.

The embedder owns the `AudioContext`: `createMediaElementSource(audioEl)`
→ analyser (`fftSize` 256, smoothing `0.82`) → destination, then a
`requestAnimationFrame` loop posts `getByteFrequencyData` bins. The audio
must be CORS-clean for the analyser to read it — the audio origin must
send `Access-Control-Allow-Origin` and the `<audio>` element needs
`crossorigin="anonymous"`.

## keyboard controls & hotkeys

| Key | Action |
| :--- | :--- |
| `[ H ]` | **Toggle Wallpaper Mode** (Hides/shows all UI chrome) |
| `Double Click` | **Toggle HUD Controls** anywhere on the canvas |
| `[ V ]` | **Auto-VJ Mode** (Algorithmic auto-pilot scene rotation) |
| `[ O ]` | **Toggle Orchestrator** (DSL script editor & timeline) |
| `[ Space ]` / `[ P ]` | **Play / Pause** current orchestrator DSL script |
| `[ F ]` | **Fullscreen Canvas** |
| `[ [ ]` | **Toggle Left Panel** (Multi-Track Stem Deck) |
| `[ ] ]` | **Toggle Right Panel** (Glitch FX & Mouse Inspector) |
| `[ \ ]` | **Toggle Bottom Panel** (Filmstrip Library Browser) |
| `[ 1 ] - [ 0 ]` | **Trigger Glitch FX 1 through 10** |

---

## project structure

```
343-engine/
├── images/                         # Drop your images here (.jpg, .png, .webp) - auto-indexed!
├── index.html                      # Studio HUD, deck controls, and canvas layout
├── embed.html                      # Chrome-less embed twin (audio visualizer, same DOM ids)
├── assets/                         # og-image.png (1200x630) + apple-touch-icon.png (180x180)
├── engine.js                       # WebGL 1.0 engine, GLSL shaders, audio & VJ sequencer
├── style.css                       # Retro cyberpunk studio styling & responsive panels
├── server.js                       # Zero-dependency Node.js server with auto-indexer & upload API
├── manifest.json                   # Auto-generated image catalog (auto-created on boot)
├── generate-manifest.js            # Standalone CLI image indexer
├── desktop-wallpaper-injector.ps1  # Win32 WorkerW desktop icon injector
├── start-desktop-background.bat    # Windows background launcher
├── stop-desktop-background.bat     # Windows background cleanup
├── start-hyprland-wallpaper.py     # Linux Wayland layer-shell runner
├── share-public-url.sh             # Instant SSH public HTTPS tunnel
├── preview.jpg                     # High-res preview capture
└── thumbnail.jpg                   # Thumbnail art
```

---

## feeding the beast: loading your images

the true power of this engine comes from your own image library. you can feed it photos, 3D renders, vintage scans, album covers, sketches, or previous glitch-art — it is not picky, it is hungry.

### method A: zero-effort in-browser drag & drop
1. open `http://localhost:3000` in your browser.
2. select any bunch of `.jpg`, `.jpeg`, `.png`, or `.webp` files on your computer.
3. drag and drop them directly onto the canvas window!
4. they immediately load into the live stem deck and filmstrip, and are saved into `images/`.

### method B: directory drop
1. drop any image files into `images/`.
2. `server.js` auto-indexes them on startup and on reload.
3. if running a custom server or offline static viewer, you can also run:
   ```bash
   node generate-manifest.js
   ```

### pro-tips for maximum visual carnage
- **mix orientations:** the engine has 3 dedicated multi-track stem decks: Stem 1 (prefers Landscape), Stem 2 (prefers Square), and Stem 3 (prefers Portrait). feeding it a mix of all three produces the richest composite transitions.
- **high contrast & texture:** high-contrast images, street photography, geometric patterns, and bold typography make the datamosh motion vectors and ASCII tone focus explode with depth.
- **any resolution:** the WebGL pipeline automatically handles scaling and aspect-ratio preservation across your display.

---

## tests

`tests/site-smoke.test.mjs` is a smoke test for the site shell (run with `node --test tests/site-smoke.test.mjs`).

## license

this project is licensed under the **WTFPL** (Do What The Fuck You Want To Public License) - see the [LICENSE](LICENSE) file for details. the license, like the engine, is not here to tell you no.
