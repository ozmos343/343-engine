# Ozmos-343 // Infinity Datamosh Studio & Living Wallpaper

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-success.svg)]()
[![WebGL](https://img.shields.io/badge/Render-WebGL%201.0%20%2F%20GLSL-red.svg)]()
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20Linux%20%7C%20Browser-purple.svg)]()

> A pure, dependency-free interactive WebGL living wallpaper engine, glitch-art synthesizer, and algorithmic VJ studio powered by an archive of 271 original glitch-art works.

![Preview](preview.jpg)

---

## Highlights

- **Zero Runtime Dependencies:** Pure vanilla ES6+ and WebGL GLSL shaders on the client. Native Node.js HTTP server on the backend. No npm installs or build steps needed.
- **Real-Time Codec Datamosh:** Dual ping-pong Framebuffer Objects (FBO) simulate I-frame dropouts, motion vector bleed, and persistent frame displacement.
- **Glitché-Inspired ASCII Typography Atlas:** Dynamic in-memory bitmap glyph atlas with multiple rendering modes:
  - *Grid vs Freeform Fluid Drift:* Characters break free from strict cell geometry and flow with visual velocity.
  - *Tone Focus Masking:* Target character generation strictly to shadow contours, specular highlights, or full dynamic range.
  - *Glitché Color Palettes:* Native image sampling, obsidian/cyan contours, amber bloom, electric cyan, and retro monochrome.
  - *Interactive Glyph Shatter:* Moving the mouse or clicking radially fragments ASCII cells off the grid with dynamic zoom.
- **13 Glitch Effect Suites & Paint Brushes:**
  - `RGB Split / Chromatic Aberration`
  - `Scanline Tear & H-SYNC Jitter`
  - `JPEG Macroblock DCT Corruption`
  - `Bayer Matrix Dither (2-bit & 4-bit)`
  - `Directional Pixel Sorting (Horizontal & Vertical)`
  - `VHS Head-Drop Magnetic Tracking Drift`
  - `CRT Barrel Warp, Scanlines & Vignette`
  - `Bitcrush Mosaic Collapse`
  - `Slit-Scan Time-Warp Spiral Ribbon`
- **Effect-Specific Click Detonations:** Clicking anywhere detonates unique visual shockwaves tailored to the active effect (e.g. black hole swirl for smear, flashbang reveal for X-ray, typography supernova for ASCII).
- **Interactive Mouse Smear & Symmetry:** Paint real-time datamosh fluid smears directly onto the canvas with customizable radius and strength, plus an optional symmetry mirror (`OFF`, `VERTICAL`, `HORIZONTAL`, `QUAD 4-WAY`).
- **Live VJ DSL Orchestrator & Recorder:** Code time-stamped visual choreography scenes in a simple declarative script format, or hit `[REC]` to capture live mouse, fader, and effect performance as reusable scripts.
- **Native Windows Desktop Wallpaper:** Includes a standalone PowerShell + Win32 script (`desktop-wallpaper-injector.ps1`) that pins the engine directly behind desktop icons using the Windows `WorkerW` / `Progman` interface (no third-party paywalled software required).
- **Linux Wayland Hyprland Layer-Shell:** Run natively as a Wayland background window using `start-hyprland-wallpaper.py` (WebKit2GTK + gtk-layer-shell).

---

## Quick Start

### 1. Run in Browser (Local Web Studio)

No package installation required. Requires [Node.js](https://nodejs.org/):

```bash
# Start local server on port 3000
node server.js
```

Open your browser to:
```
http://localhost:3000
```

### 2. Run as Native Windows Desktop Wallpaper

Double-click or run:
```cmd
start-desktop-background.bat
```
This launches a lightweight borderless client and attaches it directly behind your Windows desktop icons.

To stop the background and restore your standard desktop:
```cmd
stop-desktop-background.bat
```

### 3. Run on Linux (Hyprland / Wayland Layer-Shell)

Ensure GTK 3, WebKit2GTK, and `gtk-layer-shell` are installed, then run:
```bash
python3 start-hyprland-wallpaper.py
```

### 4. Remote Public Sharing (No Accounts Needed)

To share your studio session with a friend or test on a mobile device over HTTPS:
```bash
bash share-public-url.sh
```

---

## Keyboard Controls & Hotkeys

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

## Project Structure

```
infinity-datamosh/
├── images/                         # 271 high-resolution glitch-art archive works
├── index.html                      # Studio HUD, deck controls, and canvas layout
├── engine.js                       # WebGL 1.0 engine, GLSL shaders, audio & VJ sequencer
├── style.css                       # Retro cyberpunk studio styling & responsive panels
├── server.js                       # Zero-dependency local Node.js HTTP server
├── manifest.json                   # Auto-generated catalog of images and aspect ratios
├── generate-manifest.js            # Node script to re-index the images/ directory
├── desktop-wallpaper-injector.ps1  # Win32 WorkerW desktop icon injector
├── start-desktop-background.bat    # Windows background launcher
├── stop-desktop-background.bat     # Windows background cleanup
├── start-hyprland-wallpaper.py     # Linux Wayland layer-shell runner
├── share-public-url.sh             # Instant SSH public HTTPS tunnel
├── preview.jpg                     # High-res preview capture
└── thumbnail.jpg                   # Thumbnail art
```

---

## Adding Your Own Artwork

1. Drop any `.jpg`, `.jpeg`, or `.png` images into the `images/` directory.
2. Rebuild the manifest:
   ```bash
   node generate-manifest.js
   ```
3. Refresh `http://localhost:3000`. The engine will automatically catalog their orientations (portrait, landscape, square) and incorporate them into the stem deck and filmstrip.

---

## License

MIT License. Designed and authored by Oz & the Antigravity Team.
