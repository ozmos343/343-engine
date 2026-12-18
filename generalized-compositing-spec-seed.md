# 343 generalized compositing — spec seed

captured 2026-12-17 ~21:27–21:30 cst from discussion with oz. discussion/spec seed only — do not build without oz's go.

## context

- oz downloaded the @yourlocalbreadman carousel pictures (10 images, at `~/workspace/your_files/instagram-DgyEs6bjent/`, notably `03.jpg` and `06.jpg`).
- someday: download every picture from that account, including carousels, and feed them into 343. later, not now.

## the shape oz confirmed

### generalized compositing

- currently 3 layers; which image shows where is determined by a function/mask/pattern, weighted.
- generalize the pattern: the current ways of deciding become instances of one general form.
- n layers/images, unbounded — as many as you want.

### relationships between images

- more ways to mask.
- one image's mask can be a function of another image (a masks b, etc.) — this falls out of the general form rather than being a special case.

### ingest pattern

- no images by default.
- a directory on the server/install that 343 pulls from; the library is whatever is in that directory.
- plus: paste a url, upload an image, upload a zip full of images.

## general mask form — proposal, undecided (2026-12-17 discussion)

grounded in current engine.js shader: 3 stems, `uFadeStyle` 0–3 (perlin / macroblock / blend_if / slitscan) computing `maskStem2`/`maskStem3` per pixel, then sequential mixes over an accumulated composite (stem3 via `mix(col3, abs(composite-col3), 0.35)`; mouse xray `max()`s into maskStem3; stem1 sampled at raw uv, stems 2–3 at displaced uv).

proposed general form:

- a **layer** = { source image, field expression, gain/volume, combine op, uv transform }.
- a **field** is a scalar function of context: uv, time, phase, audio bands, mouse, own sampled color, other layers' sampled colors, composite-so-far. output is a real number (overshoot allowed — xray flash already hits 1.8); clamping is a combine-time choice.
- fields are built from **primitives** (noise, block hash, luma/hue of a referenced image, sweep, radial brush, constant) plus **combinators** (threshold/smoothstep, invert, multiply, max/min, add, remap). the four current fade styles decompose into primitive+combinator expressions, per layer instead of one global style.
- **combine** is sequential (painter's algorithm) by default — reproduces current behavior exactly, order matters, each layer can read composite-so-far. normalized weighted-sum (partition of unity) is a possible alternate combine mode, but can't express occlusion or the abs-diff stem.
- image relationships fall out: "a masks b" = b's field references a's sampled color. references restricted to earlier layers + composite-so-far keeps it acyclic.
- representation: serializable expression tree / dsl per layer; a preset is a list of layers. shader generated/unrolled per active layer count. honest constraint: webgl texture units cap simultaneously-resident images (~16), so unbounded library ≠ all resident — active-set residency is its own problem.

open fork: field as free expression/dsl vs fixed primitive menu with parameters.

## open discussion questions

- what is the general form, exactly — what does a mask function take in and return, and how do the current three-layer patterns express as instances of it?
- how are weights expressed and combined when n images compete for a pixel/region?
- what relationships between images are first-class (a masks b, a gates b, luminance/edge/color-derived masks, …)?
- ingest details: directory watching vs scan-on-load, zip handling, url fetch rules, dedupe, ordering/naming.
- performance envelope at large n / large libraries (the breadman full-account case).
