# manifest — agent-projects/infinity-datamosh

- **reads:** `images/` source image archive (user-supplied), `manifest.json`, `LivelyInfo.json`, `LivelyProperties.json`, `engine.js`
- **writes:** `manifest.json` (via `generate-manifest.js`), WebGL FBO feedback frames in browser
- **provides:** 343·Eternity Engine (`343·E²`) — dependency-free WebGL 1.0 / GLSL interactive living wallpaper engine, glitch-art synthesizer, and VJ studio (`index.html`, `engine.js`, `server.js`)
- **needs:** modern WebGL browser (optional Node.js for `server.js` / `generate-manifest.js`, or Lively Wallpaper / Hyprland)
- **entry point:** `node server.js` (or `start-desktop-background.bat` / `index.html`)
- **tests:** manual/visual WebGL verification (zero-dependency static engine)
