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

## open discussion questions

- what is the general form, exactly — what does a mask function take in and return, and how do the current three-layer patterns express as instances of it?
- how are weights expressed and combined when n images compete for a pixel/region?
- what relationships between images are first-class (a masks b, a gates b, luminance/edge/color-derived masks, …)?
- ingest details: directory watching vs scan-on-load, zip handling, url fetch rules, dedupe, ordering/naming.
- performance envelope at large n / large libraries (the breadman full-account case).
