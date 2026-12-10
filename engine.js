// engine.js - 343·Eternity Engine (343·E²) Studio, Sequencer, DSL Parser & Live Recorder
// Pure Modern JavaScript (ES6+ & WebGL)

(function () {
  'use strict';

  // Narrow-screen (mobile) layout gate. The CSS breakpoint is
  // max-width: 768px; JS mirrors it so pill labels and auto-vj match
  // the layout the user actually sees.
  function isNarrowLayout() {
    return window.matchMedia('(max-width: 768px)').matches;
  }

  // --- GLITCHÉ & MOSHE PALETTES ---
  // ASCII palettes. glitche-70 stays first (it is the default at
  // index 0). then the 16 gigglebitch builtins, exact ids and
  // strings from gigglebitch-core rust palette.rs BUILTIN_PALETTES
  // (the seed data from gigglebitch/filters/ascii.py) — full parity
  // with gigglebitch's palette set, Dec 10 2026. then the 343-only
  // extras, then the legacy 343 ids kept as aliases so existing
  // DSL lines (palette=classic-10 etc.) keep working.
  const ASCII_PALETTES = [
    {
      id: 'glitche-70',
      name: 'Glitche 70-Step Ultra Ramp',
      chars: ' .\'`^",:;Il!i~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$'
    },
    { id: 'dense', name: 'Dense ( .:-=+*#%@)', chars: ' .:-=+*#%@' },
    { id: 'sparse', name: 'Sparse ( ..::##@@)', chars: '  ..::##@@' },
    { id: 'brutal', name: 'Brutal ( .#)', chars: ' .#' },
    { id: 'matrix', name: 'Matrix ( .01)', chars: ' .01' },
    { id: 'baroque', name: 'Baroque', chars: ' .·:;!|/\\(){}[]~@' },
    { id: 'wet_socks', name: 'Wet Socks ( ~)', chars: '  ~' },
    { id: 'wet_socks_2', name: 'Wet Socks 2 (~~~≈≈≋Ω)', chars: '   ~~~≈≈≋Ω' },
    { id: 'liturgical', name: 'Liturgical ( .:;coO0@)', chars: ' .:;coO0@' },
    { id: 'meat_printer', name: 'Meat Printer ( ░▒▓█)', chars: ' ░▒▓█' },
    { id: 'aphasia', name: 'Aphasia ( ..??!!)', chars: '  ..??!!' },
    { id: 'low_tide', name: 'Low Tide ( ,.~≈≋@)', chars: '  ,.~≈≋@' },
    { id: 'braille_fog', name: 'Braille Fog (⠁⠃⠇⠧⠷⠿)', chars: ' ⠁⠃⠇⠧⠷⠿' },
    { id: 'debt', name: 'Debt ( .i1$€£)', chars: '  .i1$€£' },
    { id: 'static_litany', name: 'Static Litany ( .:lILX#)', chars: '  .:lILX#' },
    { id: 'moth_ball', name: 'Moth Ball ( .oO0@)', chars: '  .oO0@' },
    { id: 'phoneme_soup', name: 'Phoneme Soup ( əɪʊæɔŋʃ)', chars: '  əɪʊæɔŋʃ' },
    {
      id: 'glitche-katakana',
      name: 'Glitche Cyber Katakana (ｦｱｳｴｵ...)',
      chars: ' ｦｧｨｩｪｫｬｭｮｯｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ'
    },
    {
      id: 'glitche-math',
      name: 'Glitche Math & Greek (·÷±√≈≠≡≤≥∑∏...)',
      chars: ' ·÷±√≈≠≡≤≥∑∏∫∂∇∈∉∩∪αβγδεθλμπστωΩ'
    },
    {
      id: 'glitche-hex',
      name: 'Glitche Hex Machine Code (0-F)',
      chars: ' 0123456789ABCDEF'
    },
    {
      id: 'glitche-punctuated',
      name: 'Glitche Punctuation & Noise',
      chars: ' .·:;!|/\\(){}[]~@?#$%^&*-_+'
    },
    {
      id: 'classic-10',
      name: 'Classic 10-Step ( .:-=+*#%@)',
      chars: ' .:-=+*#%@'
    },
    {
      id: 'moshe-liturgical',
      name: 'Moshe Liturgical ( .:;coO0@)',
      chars: ' .:;coO0@'
    },
    {
      id: 'moshe-braille',
      name: 'Moshe Braille Density Fog (⠁⠃⠇⠧⠷⠿)',
      chars: ' ⠁⠃⠇⠧⠷⠿'
    },
    {
      id: 'glitche-matrix',
      name: 'Digital Matrix Binary ( .01)',
      chars: ' .01'
    },
    {
      id: 'glitche-blocks',
      name: 'Glitche Meat Printer Blocks (░▒▓█)',
      chars: ' ░▒▓█▀▄▌▐'
    }
  ];

  // gigglebitch palette reading modes (palette.rs: pick_index).
  // 0 ramp: written order, brightness -> index (what 343 always
  // did). 1 density: the glyph set is sorted by measured ink on the
  // CPU side, so any alphabet orders itself; the shader math is the
  // same as ramp. 2 second: brightness picks a band of 3, saturation
  // picks within it. 3 bag: brightness-weighted gaussian over the
  // whole set. stochastic is the ramp jitter (sigma 1.2) from the
  // same pick_index.
  const ASCII_MODE_NAMES = { ramp: 0, density: 1, second: 2, bag: 3 };

  // --- PRE-PACKAGED ORCHESTRATION SCENE PRESETS (DSL) ---
  const SCENE_PRESETS = {
    cyberpunk: `# Scene: "Cyberpunk Meltdown"
# Author: Ozmos-343
duration 24s
fade_style perlin
mosh_smear 0.45

# Timeline Cues
@ 00:00 stem1 load="landscape:random" vol=1.0
@ 00:00 stem2 load="square:random" vol=0.0
@ 00:00 stem3 load="portrait:random" vol=0.0
@ 00:00 fx.crt latch=true curvature=1.2

@ 00:04 stem2 ramp_vol=0.85 time=2s
@ 00:06 fx.ascii trigger palette=glitche-katakana color=fullcolor layout=freeform scatter=0.6 cell=14px decay=5.0s
@ 00:10 mosh.burst
@ 00:12 stem3 swap="portrait:intense"
@ 00:14 fx.pixelsort trigger dir=vertical thresh=0.55 decay=3.5s
@ 00:18 fx.vhs trigger decay=4s
@ 00:22 mosh.burst
`,
    vhs_ghost: `# Scene: "Analog Tape Ghost"
# Author: Ozmos-343
duration 20s
fade_style slitscan
mosh_smear 0.35

@ 00:00 stem1 load="landscape:random" vol=1.0
@ 00:00 fx.vhs latch=true
@ 00:03 fx.slitscan trigger speed=1.8 decay=5s
@ 00:06 stem2 load="square:random" vol=0.8
@ 00:08 fx.ascii trigger palette=moshe-liturgical color=white cell=16px decay=6s
@ 00:13 mosh.burst
@ 00:16 fx.scanlines trigger decay=3s
@ 00:19 fx.vhs latch=false
`,
    glitchstorm: `# Scene: "Acid Glitchstorm"
# Author: Ozmos-343
duration 16s
fade_style macroblock
mosh_smear 0.70

@ 00:00 stem1 load="square:random" vol=1.0
@ 00:02 fx.bitcrush latch=true
@ 00:04 fx.jpeg trigger blockSize=32px decay=3s
@ 00:06 mosh.burst
@ 00:08 stem3 swap="portrait:random"
@ 00:09 fx.dither trigger levels=2 decay=3s
@ 00:12 fx.chroma trigger decay=2.5s
@ 00:14 mosh.burst
@ 00:15 fx.bitcrush latch=false
`,
    canibus_flow: `# Scene: "Poet Laureate Infinity (Multi-Track Flow)"
# Author: Ozmos-343
duration 30s
fade_style blend_if
mosh_smear 0.40

@ 00:00 stem1 load="landscape:random" vol=1.0 solo=false
@ 00:00 stem2 load="square:random" vol=0.0
@ 00:00 stem3 load="portrait:random" vol=0.0

# Verse 1: Drop Stem 2 In
@ 00:05 stem2 ramp_vol=0.9 time=2s
@ 00:08 fx.ascii trigger palette=glitche-70 color=amber cell=12px decay=5s

# Solo Stem 2 (Drop out others)
@ 00:12 stem2 solo=true
@ 00:15 mosh.burst

# Release Solo & Bring in Stem 3 Lead
@ 00:17 stem2 solo=false
@ 00:18 stem3 load="portrait:random" vol=0.75
@ 00:22 fx.pixelsort trigger dir=horizontal thresh=0.5 decay=4s
@ 00:26 stem1 swap="landscape:random"
@ 00:28 mosh.burst
`
  };

  // --- WebGL Shaders with True Bitmap Glyph Texture & Mouse Brushes ---
  const VS_SOURCE = `
    attribute vec2 aPosition;
    varying vec2 vUv;
    void main() {
      vUv = (aPosition + 1.0) * 0.5;
      gl_Position = vec4(aPosition, 0.0, 1.0);
    }
  `;

  const FS_SOURCE = `
    precision highp float;
    varying vec2 vUv;

    uniform sampler2D uStem1;
    uniform sampler2D uStem2;
    uniform sampler2D uStem3;
    uniform sampler2D uFeedback;
    uniform sampler2D uAsciiAtlas;

    uniform float uVol1;
    uniform float uVol2;
    uniform float uVol3;

    uniform int uFadeStyle;
    uniform float uFadePhase;
    uniform float uMoshAmount;
    uniform float uGlitchBurst;
    uniform float uTime;
    uniform vec2 uResolution;

    uniform float uAudioBass;
    uniform float uAudioMid;
    uniform float uAudioTreble;
    uniform float uBeatPulse; // 1.0 on a detected beat, decays to 0 — beat-mode outward pulse

    uniform vec2 uMousePos;
    uniform vec2 uMouseVel;
    uniform int uMouseMode;
    uniform float uMouseClickWave;
    uniform float uMouseStrength;
    uniform float uMouseRadius;
    uniform int uMouseMirror;

    uniform float uFxChroma;
    uniform float uFxScanlines;
    uniform float uFxJpeg;
    uniform float uFxDither;
    uniform float uFxPixelSort;
    uniform float uFxAscii;
    uniform float uFxVhs;
    uniform float uFxCrt;
    uniform float uFxBitcrush;
    uniform float uFxSlitscan;
    // gigglebitch ports (Dec 10, 2026): one uniform per ported effect,
    // following the same envelope pattern as the ten above.
    uniform float uFxBlur;
    uniform float uFxChannelSmear;
    uniform float uFxChromaDrift;
    uniform float uFxEdges;
    uniform float uFxGhostAscii;
    uniform float uFxGrayscale;
    uniform float uFxInvert;
    uniform float uFxLcd;
    uniform float uFxMirror;
    uniform float uFxMoire;
    uniform float uFxNoise;
    uniform float uFxPixelate;
    uniform float uFxRotate;
    uniform float uFxRowEcho;
    uniform float uFxScan;
    uniform float uFxSineWarp;
    uniform float uFxBlockDisplace;
    uniform float uFxBitplane;

    uniform float uBlurRadius;
    uniform float uSmearWindow;
    uniform float uDriftAmount;
    uniform float uEdgeThresh;
    uniform float uGhostCellSize;
    uniform float uGhostDim;
    uniform float uGhostOpacity;
    uniform float uLcdOffset;
    uniform float uMirrorAxis;
    uniform float uMoireFreq;
    uniform float uMoireAmp;
    uniform float uNoiseAmount;
    uniform float uPixelSize;
    uniform float uRotateTurns;
    uniform float uEchoGap;
    uniform float uScanBand;
    uniform float uScanLength;
    uniform float uSineAmp;
    uniform float uSineWave;
    uniform float uBlockGrid;
    uniform float uBitplane;

    uniform float uAsciiCellSize;
    uniform float uAsciiCharCount;
    uniform int uAsciiColorMode;
    uniform int uAsciiLayout;
    uniform float uAsciiScatter;
    uniform int uAsciiToneFocus;
    uniform int uAsciiMode;
    uniform int uAsciiStochastic;
    uniform float uPixelSortThresh;
    uniform int uPixelSortDir;
    uniform float uJpegBlockSize;
    uniform float uCrtCurvature;
    uniform float uDitherLevels;
    uniform float uSlitScanSpeed;

    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

    float snoise(vec2 v) {
      const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
      vec2 i  = floor(v + dot(v, C.yy));
      vec2 x0 = v -   i + dot(i, C.xx);
      vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      vec4 x12 = x0.xyxy + C.xxzz;
      x12.xy -= i1;
      i = mod289(i);
      vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
      m = m*m;
      m = m*m;
      vec3 x = 2.0 * fract(p * C.www) - 1.0;
      vec3 h = abs(x) - 0.5;
      vec3 ox = floor(x + 0.5);
      vec3 a0 = x - ox;
      m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
      vec3 g;
      g.x  = a0.x  * x0.x  + h.x  * x0.y;
      g.yz = a0.yz * x12.xz + h.yz * x12.yw;
      return 130.0 * dot(m, g);
    }

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    // gigglebitch palette reading modes (palette.rs: pick_index).
    // ramp and density share the index math — density reorders the
    // atlas on the CPU side, so the shader only needs ramp, second
    // and bag. stochastic is the gaussian jitter around the ramp
    // index (sigma 1.2) from the same pick_index. the stochastic
    // draws change 4x/second, not every frame, or they flicker.
    float asciiCharIndex(float luma, vec3 color, vec2 cellIdx) {
      float n = uAsciiCharCount;
      if (n <= 1.0) return 0.0;
      if (uAsciiMode == 2) {
        // second: brightness picks a band of 3, saturation picks within it.
        float centre = floor(luma * (n - 1.0) + 0.5);
        float lo = max(centre - 1.0, 0.0);
        float hi = min(centre + 1.0, n - 1.0);
        float mx = max(color.r, max(color.g, color.b));
        float mn = min(color.r, min(color.g, color.b));
        float sat = mx > 0.0 ? (mx - mn) / mx : 0.0;
        if (sat < 0.333) return lo;
        if (sat > 0.666) return hi;
        return floor((lo + hi) * 0.5);
      }
      if (uAsciiMode == 3) {
        // bag: brightness-weighted gaussian over the palette, sigma
        // 0.2 of the palette length.
        float seed = floor(uTime * 4.0);
        float u1 = max(hash(cellIdx + vec2(seed, 17.0)), 0.0001);
        float u2 = hash(cellIdx + vec2(31.0, seed));
        float z = sqrt(-2.0 * log(u1)) * cos(6.28318530718 * u2);
        return clamp(floor(luma * (n - 1.0) + z * 0.2 * (n - 1.0) + 0.5), 0.0, n - 1.0);
      }
      if (uAsciiStochastic > 0) {
        float seed = floor(uTime * 4.0);
        float u1 = max(hash(cellIdx + vec2(seed, 17.0)), 0.0001);
        float u2 = hash(cellIdx + vec2(31.0, seed));
        float z = sqrt(-2.0 * log(u1)) * cos(6.28318530718 * u2);
        return clamp(floor(luma * (n - 1.0) + z * 1.2 + 0.5), 0.0, n - 1.0);
      }
      return floor(luma * n);
    }

    float luminance(vec3 c) {
      return dot(c, vec3(0.299, 0.587, 0.114));
    }

    // HSV helpers for chroma_drift (gigglebitch quantizes hue into
    // buckets and offsets each one). Standard branchless-ish forms.
    vec3 rgb2hsv(vec3 c) {
      vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
      vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
      vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
      float d = q.x - min(q.w, q.y);
      float e = 1.0e-10;
      return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
    }
    vec3 hsv2rgb(vec3 c) {
      vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
      vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
      return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
    }

    float bayer4(vec2 p) {
      int x = int(mod(p.x, 4.0));
      int y = int(mod(p.y, 4.0));
      int index = x + y * 4;
      if (index == 0) return 0.0 / 16.0;
      if (index == 1) return 8.0 / 16.0;
      if (index == 2) return 2.0 / 16.0;
      if (index == 3) return 10.0 / 16.0;
      if (index == 4) return 12.0 / 16.0;
      if (index == 5) return 4.0 / 16.0;
      if (index == 6) return 14.0 / 16.0;
      if (index == 7) return 6.0 / 16.0;
      if (index == 8) return 3.0 / 16.0;
      if (index == 9) return 11.0 / 16.0;
      if (index == 10) return 1.0 / 16.0;
      if (index == 11) return 9.0 / 16.0;
      if (index == 12) return 15.0 / 16.0;
      if (index == 13) return 7.0 / 16.0;
      if (index == 14) return 13.0 / 16.0;
      return 5.0 / 16.0;
    }

    vec2 crtCurve(vec2 uv, float strength) {
      uv = (uv - 0.5) * 2.0;
      uv *= 1.0 + strength * 0.1;
      uv.x *= 1.0 + pow((abs(uv.y) / (6.0 / strength)), 2.0);
      uv.y *= 1.0 + pow((abs(uv.x) / (5.0 / strength)), 2.0);
      uv = (uv / 2.0) + 0.5;
      return uv;
    }

    void main() {
      vec2 uv = vUv;

      // Beat pulse: the image swells outward from center on each beat.
      // uBeatPulse is 1.0 on a detected beat and decays to 0; the JS
      // reactivity mode decides how strong it is (beat mode) or whether
      // it exists at all (every other mode sends 0).
      if (uBeatPulse > 0.001) {
        uv = vec2(0.5) + (uv - vec2(0.5)) * (1.0 - uBeatPulse * 0.08);
      }

      vec2 mouseDist = uv - uMousePos;
      vec2 mDistAspect = vec2(mouseDist.x * (uResolution.x / uResolution.y), mouseDist.y);
      float distToMouse = length(mDistAspect);
      float brushRadius = uMouseRadius;
      float brushInfluence = smoothstep(brushRadius, brushRadius * 0.15, distToMouse) * uMouseStrength;

      // Optional Symmetry Mirroring (0 = strictly cursor / no mirror, 1 = Vertical Top/Bottom, 2 = Horizontal Left/Right, 3 = Quad)
      if (uMouseMirror > 0) {
        if (uMouseMirror == 1 || uMouseMirror == 3) {
          vec2 dV = uv - vec2(uMousePos.x, 1.0 - uMousePos.y);
          dV.x *= (uResolution.x / uResolution.y);
          float distV = length(dV);
          distToMouse = min(distToMouse, distV);
          brushInfluence = max(brushInfluence, smoothstep(brushRadius, brushRadius * 0.15, distV) * uMouseStrength);
        }
        if (uMouseMirror == 2 || uMouseMirror == 3) {
          vec2 dH = uv - vec2(1.0 - uMousePos.x, uMousePos.y);
          dH.x *= (uResolution.x / uResolution.y);
          float distH = length(dH);
          distToMouse = min(distToMouse, distH);
          brushInfluence = max(brushInfluence, smoothstep(brushRadius, brushRadius * 0.15, distH) * uMouseStrength);
        }
        if (uMouseMirror == 3) {
          vec2 dQ = uv - vec2(1.0 - uMousePos.x, 1.0 - uMousePos.y);
          dQ.x *= (uResolution.x / uResolution.y);
          float distQ = length(dQ);
          distToMouse = min(distToMouse, distQ);
          brushInfluence = max(brushInfluence, smoothstep(brushRadius, brushRadius * 0.15, distQ) * uMouseStrength);
        }
      }

      float activeCrt = uFxCrt;
      if (uMouseMode == 17) activeCrt = max(activeCrt, brushInfluence);
      if (uMouseMode == 17 && uMouseClickWave > 0.005) {
        float degauss = sin(distToMouse * 35.0 - (1.0 - uMouseClickWave) * 18.0) * smoothstep(brushRadius * 2.2, 0.0, distToMouse) * uMouseClickWave * uMouseStrength;
        uv += normalize(mouseDist + 0.0001) * degauss * 0.14;
        activeCrt = max(activeCrt, abs(degauss) * 2.5);
      }
      if (activeCrt > 0.01) {
        vec2 curvedUv = crtCurve(uv, uCrtCurvature);
        uv = mix(uv, curvedUv, activeCrt * 0.8);
      }

      // --- gigglebitch ports: UV transforms (applied before the stems
      // are sampled, like crt) ---
      // pixelate: one pixel per size×size block (gigglebitch rust
      // parity, nearest upsample). The mix ramps the quantisation in
      // with the envelope instead of snapping it on.
      if (uFxPixelate > 0.01) {
        vec2 cells = uResolution / uPixelSize;
        vec2 quantUv = (floor(uv * cells) + 0.5) / cells;
        uv = mix(uv, quantUv, clamp(uFxPixelate, 0.0, 1.0));
      }
      // mirror: fold one half onto the other (gigglebitch rust parity).
      // axis 0 = horizontal (left folds onto right), 1 = vertical.
      if (uFxMirror > 0.01) {
        vec2 folded = uv;
        if (uMirrorAxis < 0.5) {
          folded.x = uv.x < 0.5 ? 1.0 - uv.x : uv.x;
        } else {
          folded.y = uv.y < 0.5 ? 1.0 - uv.y : uv.y;
        }
        uv = mix(uv, folded, clamp(uFxMirror, 0.0, 1.0));
      }
      // rotate: quarter-turns clockwise around the centre (gigglebitch
      // rust parity). Aspect-corrected so the turn is a true 90° on
      // wide canvases; edges clamp like the rest of the engine.
      if (uFxRotate > 0.01) {
        vec2 c = uv - 0.5;
        float aspect = uResolution.x / uResolution.y;
        c.x *= aspect;
        float ang = uRotateTurns * 1.5707963;
        float cs = cos(ang);
        float sn = sin(ang);
        c = vec2(c.x * cs - c.y * sn, c.x * sn + c.y * cs);
        c.x /= aspect;
        uv = mix(uv, c + 0.5, clamp(uFxRotate, 0.0, 1.0));
      }
      // sine_warp: each row rolled sideways by a sine of its height
      // (gigglebitch glitch.py, amp in fractions of the width,
      // wavelength in fractions of the height). fract() wraps exactly
      // like the numpy roll it mirrors.
      if (uFxSineWarp > 0.01) {
        float wave = sin(uv.y * 6.28318 / uSineWave + uTime * 1.5) * uSineAmp;
        uv.x = fract(uv.x + wave * uFxSineWarp);
      }

      vec2 mouseDisplacement = vec2(0.0);
      if (uMouseMode == 0) {
        float influence = exp(-distToMouse * 10.0) * uMouseStrength;
        vec2 vel = uMouseVel;
        if (uMouseMirror == 1 || uMouseMirror == 3) {
          vec2 dV = uv - vec2(uMousePos.x, 1.0 - uMousePos.y);
          dV.x *= (uResolution.x / uResolution.y);
          if (length(dV) < length(mDistAspect)) vel.y = -vel.y;
        }
        if (uMouseMirror == 2 || uMouseMirror == 3) {
          vec2 dH = uv - vec2(1.0 - uMousePos.x, uMousePos.y);
          dH.x *= (uResolution.x / uResolution.y);
          if (length(dH) < length(mDistAspect)) vel.x = -vel.x;
        }
        mouseDisplacement += vel * influence * 0.22;
      }

      // EFFECT-SPECIFIC CLICK DETONATIONS
      if (uMouseClickWave > 0.005) {
        float clickPwr = uMouseClickWave * uMouseStrength;

        // Mode 0: Fluid Smear -> Implosion Vortex / Black Hole Swirl
        if (uMouseMode == 0) {
          vec2 perp = vec2(-mouseDist.y, mouseDist.x);
          float vortex = smoothstep(brushRadius * 2.4, 0.0, distToMouse) * clickPwr;
          mouseDisplacement += (perp * 0.35 - normalize(mouseDist + 0.0001) * 0.20) * vortex;
          if (uMouseMirror == 1 || uMouseMirror == 3) {
            vec2 dV = uv - vec2(uMousePos.x, 1.0 - uMousePos.y);
            float distV = length(vec2(dV.x * (uResolution.x / uResolution.y), dV.y));
            vec2 perpV = vec2(dV.y, dV.x);
            float vortexV = smoothstep(brushRadius * 2.4, 0.0, distV) * clickPwr;
            mouseDisplacement += (perpV * 0.35 - normalize(dV + 0.0001) * 0.20) * vortexV;
          }
        }
        // Mode 2: Ripple -> Multi-Ring Chromatic Doppler Wave
        else if (uMouseMode == 2) {
          float ring = sin(distToMouse * 45.0 - (1.0 - uMouseClickWave) * 24.0);
          float ripple = ring * smoothstep(brushRadius * 2.6, 0.0, distToMouse) * clickPwr;
          mouseDisplacement += normalize(mouseDist + 0.0001) * ripple * 0.10;
        }
        // Default generic shockwave for other modes
        else if (uMouseMode < 10) {
          float waveFront = abs(distToMouse - (1.0 - uMouseClickWave) * 0.85);
          float shock = smoothstep(0.08, 0.0, waveFront) * clickPwr;
          mouseDisplacement += normalize(mouseDist + 0.0001) * shock * 0.08;
        }
      }

      float activeSlit = uFxSlitscan;
      if (uMouseMode == 19) activeSlit = max(activeSlit, brushInfluence);
      if (uMouseMode == 19 && uMouseClickWave > 0.005) {
        float spiral = sin(distToMouse * 32.0 + atan(mouseDist.y, mouseDist.x) * 4.0 - uTime * 6.0) * smoothstep(brushRadius * 2.4, 0.0, distToMouse) * uMouseClickWave * uMouseStrength;
        activeSlit = max(activeSlit, abs(spiral) * 2.4);
        mouseDisplacement += vec2(spiral * 0.14, -spiral * 0.08);
      }
      if (activeSlit > 0.01) {
        float slit = sin(uv.y * 12.0 + uTime * uSlitScanSpeed * 4.0) * cos(uv.x * 9.0);
        mouseDisplacement.x += slit * 0.05 * activeSlit;
      }

      vec4 prevFrame = texture2D(uFeedback, uv);
      float bassSurge = uAudioBass * 1.0;
      float totalMosh = uMoshAmount + uGlitchBurst * 0.5 + bassSurge * 0.3;
      vec2 motion = (prevFrame.rg - 0.5) * 0.006 * totalMosh + mouseDisplacement;

      float activeScanlines = uFxScanlines;
      if (uMouseMode == 12) activeScanlines = max(activeScanlines, brushInfluence);
      if (uMouseMode == 12 && uMouseClickWave > 0.005) {
        float yDist = abs(uv.y - uMousePos.y);
        float hSyncTear = smoothstep(0.06 * (1.0 + brushRadius), 0.0, yDist) * uMouseClickWave * uMouseStrength;
        motion.x += (hash(vec2(uTime * 12.0, uv.y)) - 0.5) * hSyncTear * 0.55;
        activeScanlines = max(activeScanlines, hSyncTear * 2.5);
      }
      if (activeScanlines > 0.01) {
        float band = floor(uv.y * 36.0);
        float jump = step(0.75, hash(vec2(band, floor(uTime * 8.0))));
        motion.x += (hash(vec2(band, uTime)) - 0.5) * 0.10 * activeScanlines * jump;
      }

      float activeSort = uFxPixelSort;
      if (uMouseMode == 15) activeSort = max(activeSort, brushInfluence);
      if (uMouseMode == 15 && uMouseClickWave > 0.005) {
        float xDist = abs(uv.x - uMousePos.x);
        float sortSpike = smoothstep(0.05 * (1.0 + brushRadius), 0.0, xDist) * uMouseClickWave * uMouseStrength;
        activeSort = max(activeSort, sortSpike * 2.6);
      }
      if (activeSort > 0.01) {
        float lumaPrev = luminance(prevFrame.rgb);
        float sortMask = smoothstep(uPixelSortThresh - 0.15, uPixelSortThresh + 0.15, lumaPrev);
        float drift = (sin(uv.x * 24.0 + uTime * 3.5) + 0.5);
        if (uPixelSortDir == 0) motion.y += sortMask * 0.06 * activeSort * drift;
        else motion.x += sortMask * 0.06 * activeSort * drift;
      }

      float activeVhs = uFxVhs;
      if (uMouseMode == 16) activeVhs = max(activeVhs, brushInfluence);
      if (uMouseMode == 16 && uMouseClickWave > 0.005) {
        float vhsBar = smoothstep(0.08, 0.0, abs(uv.y - fract(uMousePos.y + (1.0 - uMouseClickWave) * 0.6))) * uMouseClickWave * uMouseStrength;
        activeVhs = max(activeVhs, vhsBar * 2.5);
        motion.x += (hash(uv + uTime * 8.0) - 0.5) * vhsBar * 0.35;
      }
      if (activeVhs > 0.01) {
        if (uv.y > 0.92) {
          float vhsNoise = hash(vec2(floor(uv.x * 80.0), floor(uTime * 24.0)));
          motion.x += (vhsNoise - 0.5) * 0.22 * activeVhs;
        }
        float tapeRoll = sin(uv.y * 4.0 - uTime * 2.5);
        if (tapeRoll > 0.82) motion.x += 0.035 * activeVhs * (tapeRoll - 0.82);
      }

      float scanlineWave = sin(uv.y * 80.0 + uTime * 4.0) * (0.003 * uMoshAmount + uAudioTreble * 0.005);
      if (uGlitchBurst > 0.05 || uAudioBass > 0.6) {
        float tear = step(0.90, hash(vec2(floor(uv.y * 30.0), floor(uTime * 14.0))));
        motion.x += tear * (hash(vec2(uTime, uv.y)) - 0.5) * 0.14 * (uGlitchBurst + uAudioBass);
      }

      vec2 displacedUv = clamp(uv + motion + vec2(scanlineWave, 0.0), 0.001, 0.999);

      float activeChroma = uFxChroma;
      if (uMouseMode == 11) activeChroma = max(activeChroma, brushInfluence);
      vec2 chromaShift = vec2(0.007 * activeChroma + uAudioTreble * 0.008 + activeVhs * 0.004, 0.0);
      if (uMouseMode == 11 && uMouseClickWave > 0.005) {
        float chromaBurst = smoothstep(brushRadius * 2.2, 0.0, distToMouse) * uMouseClickWave * uMouseStrength;
        chromaShift += normalize(mouseDist + 0.0001) * chromaBurst * 0.07;
        activeChroma = max(activeChroma, chromaBurst * 2.5);
      }
      vec4 col1, col2, col3;

      if (activeChroma > 0.01 || uAudioTreble > 0.3 || activeVhs > 0.01) {
        col1.r = texture2D(uStem1, uv + chromaShift).r;
        col1.g = texture2D(uStem1, uv).g;
        col1.b = texture2D(uStem1, uv - chromaShift).b;
        col1.a = 1.0;

        col2.r = texture2D(uStem2, displacedUv + chromaShift * 1.5).r;
        col2.g = texture2D(uStem2, displacedUv).g;
        col2.b = texture2D(uStem2, displacedUv - chromaShift * 1.5).b;
        col2.a = 1.0;

        col3.r = texture2D(uStem3, displacedUv - chromaShift).r;
        col3.g = texture2D(uStem3, displacedUv).g;
        col3.b = texture2D(uStem3, displacedUv + chromaShift).b;
        col3.a = 1.0;
      } else {
        col1 = texture2D(uStem1, uv);
        col2 = texture2D(uStem2, displacedUv);
        col3 = texture2D(uStem3, displacedUv);
      }

      float dynamicPhase = clamp(uFadePhase + uAudioMid * 0.25, 0.0, 1.0);
      float maskStem2 = 0.5;
      float maskStem3 = 0.5;

      if (uFadeStyle == 0) {
        float n1 = snoise(displacedUv * 4.0 + vec2(uTime * 0.05, 0.0)) * 0.5 + 0.5;
        float n2 = snoise(displacedUv * 7.0 - vec2(0.0, uTime * 0.08)) * 0.5 + 0.5;
        maskStem2 = smoothstep(0.5 - dynamicPhase * 0.5, 0.5 + dynamicPhase * 0.5, n1);
        maskStem3 = smoothstep(0.6 - dynamicPhase * 0.4, 0.6 + dynamicPhase * 0.4, n2);
      } else if (uFadeStyle == 1) {
        vec2 blockSize = vec2(32.0, 32.0 * (uResolution.x / uResolution.y));
        vec2 blockCoord = floor(displacedUv * blockSize);
        float blockRnd1 = hash(blockCoord);
        float blockRnd2 = hash(blockCoord + vec2(17.3, 41.9));
        maskStem2 = step(blockRnd1, dynamicPhase);
        maskStem3 = step(blockRnd2, dynamicPhase * 0.7);
      } else if (uFadeStyle == 2) {
        float luma1 = luminance(col1.rgb);
        float luma2 = luminance(col2.rgb);
        maskStem2 = smoothstep(0.2, 0.8, luma1 + (dynamicPhase - 0.5));
        maskStem3 = step(0.7, luma2) * dynamicPhase + step(luma1, 0.2) * (1.0 - dynamicPhase);
      } else {
        float sweep = fract(displacedUv.x + sin(displacedUv.y * 12.0) * 0.1 - uTime * 0.15);
        maskStem2 = smoothstep(0.4, 0.6, sweep);
        maskStem3 = step(0.85, fract(displacedUv.y * 16.0 + dynamicPhase));
      }

      if (uMouseMode == 1) {
        float xrayMask = smoothstep(brushRadius, brushRadius * 0.15, distToMouse) * uMouseStrength;
        if (uMouseClickWave > 0.005) {
          float flash = smoothstep(brushRadius * 2.5, 0.0, distToMouse) * uMouseClickWave * uMouseStrength;
          xrayMask = max(xrayMask, flash * 1.8);
        }
        maskStem3 = max(maskStem3, xrayMask);
      }

      vec3 composite = col1.rgb * uVol1;
      vec3 blendedStem2 = mix(composite, col2.rgb, maskStem2 * uVol2);
      composite = mix(composite, blendedStem2, uVol2);

      vec3 glitchStem = mix(col3.rgb, abs(composite - col3.rgb), 0.35);
      composite = mix(composite, glitchStem, maskStem3 * uVol3);

      float activeJpeg = uFxJpeg;
      if (uMouseMode == 13) activeJpeg = max(activeJpeg, brushInfluence);
      if (uMouseMode == 13 && uMouseClickWave > 0.005) {
        float jpegBurst = smoothstep(brushRadius * 2.4, 0.0, distToMouse) * uMouseClickWave * uMouseStrength;
        activeJpeg = max(activeJpeg, jpegBurst * 2.5);
      }
      if (activeJpeg > 0.01) {
        vec2 macroCoord = floor(displacedUv * uJpegBlockSize);
        float corruptHit = step(0.88 - activeJpeg * 0.4, hash(macroCoord + floor(uTime * 4.0)));
        vec3 corruptColor = mod(composite * 3.5 + hash(macroCoord), 1.0);
        composite = mix(composite, corruptColor, corruptHit * activeJpeg);
      }

      float activeDither = uFxDither;
      if (uMouseMode == 14) activeDither = max(activeDither, brushInfluence);
      if (uMouseMode == 14 && uMouseClickWave > 0.005) {
        float ditherBurst = smoothstep(brushRadius * 2.0, 0.0, distToMouse) * uMouseClickWave * uMouseStrength;
        activeDither = max(activeDither, ditherBurst * 2.4);
        if (ditherBurst > 0.08) composite = mix(composite, 1.0 - composite, ditherBurst * 0.85);
      }
      if (activeDither > 0.01) {
        vec2 ditherCoord = uv * uResolution;
        float bThreshold = bayer4(ditherCoord) - 0.5;
        vec3 dithered = floor(composite * uDitherLevels + bThreshold) / uDitherLevels;
        composite = mix(composite, dithered, activeDither);
      }

      float activeBitcrush = uFxBitcrush;
      if (uMouseMode == 18) activeBitcrush = max(activeBitcrush, brushInfluence);
      if (uMouseMode == 18 && uMouseClickWave > 0.005) {
        float crushBurst = smoothstep(brushRadius * 2.2, 0.0, distToMouse) * uMouseClickWave * uMouseStrength;
        activeBitcrush = max(activeBitcrush, crushBurst * 2.5);
      }
      if (activeBitcrush > 0.01) {
        float levels = 4.0;
        vec3 crushed = floor(composite * levels + 0.5) / levels;
        composite = mix(composite, crushed, activeBitcrush);
      }

      // --- gigglebitch ports: per-pixel colour ops on the composite ---
      // grayscale: rec.709 luminance in all three channels (gigglebitch
      // rust parity). The engine's luminance() is rec.601 weights — the
      // difference is a hair of red weight; consistency with the rest
      // of the shader wins over a second luma path.
      float activeGray = uFxGrayscale;
      if (activeGray > 0.01) {
        composite = mix(composite, vec3(luminance(composite)), activeGray);
      }
      // invert: 255 minus the value on every channel (gigglebitch
      // glitch.py). A classic VJ strobe flash at full envelope.
      float activeInvert = uFxInvert;
      if (activeInvert > 0.01) {
        composite = mix(composite, 1.0 - composite, activeInvert);
      }
      // noise: uniform per-pixel, per-channel noise in [-amount,
      // +amount] (gigglebitch rust parity). Animated at 24fps so it
      // reads as live grain instead of stuck pixels.
      float activeNoise = uFxNoise;
      if (activeNoise > 0.01) {
        float n = hash(uv * uResolution + floor(uTime * 24.0)) * 2.0 - 1.0;
        composite = clamp(composite + n * uNoiseAmount * activeNoise, 0.0, 1.0);
      }
      // moire: a sine interference pattern added to the image, scaled
      // by luminance (gigglebitch glitch.py). Angle is fixed at 0.5
      // rad (diagonal); freq/amp are the params.
      float activeMoire = uFxMoire;
      if (activeMoire > 0.01) {
        float mAng = 0.5;
        vec2 mCoord = vec2(uv.x * uResolution.x, uv.y * uResolution.y);
        float g = (sin(6.28318 * uMoireFreq * (mCoord.x * cos(mAng) + mCoord.y * sin(mAng))) + 1.0) * 0.5;
        composite += uMoireAmp * (g - 0.5) * (0.3 + luminance(composite)) * activeMoire;
      }
      // chroma_drift: hue quantised into 6 buckets, each bucket offset
      // by a hash (gigglebitch glitch.py, HSV round-trip). The offsets
      // change every 2s. Scaled to ±0.15 hue at the default drift=0.5
      // — the raw ±0.5 would rainbow the whole frame on a beat flash.
      float activeDrift = uFxChromaDrift;
      if (activeDrift > 0.01) {
        vec3 hsv = rgb2hsv(composite);
        float bucket = floor(hsv.x * 6.0);
        float off = (hash(vec2(bucket, floor(uTime * 0.5))) - 0.5) * uDriftAmount * 0.6;
        hsv.x = fract(hsv.x + off * activeDrift);
        composite = mix(composite, hsv2rgb(hsv), activeDrift);
      }
      // bitplane: a single bit plane of the 8-bit value, per channel
      // (gigglebitch glitch.py). NOT the same as bitcrush — bitcrush
      // quantises to 4 levels, this isolates one bit (binary output).
      // Default plane 4 (a mid bit: structured, not noise, not a
      // threshold). The gigglebitch default is a random plane 1-6.
      float activeBitplane = uFxBitplane;
      if (activeBitplane > 0.01) {
        vec3 bits = floor(composite * 255.0);
        vec3 plane = mod(floor(bits / pow(2.0, uBitplane)), 2.0);
        composite = mix(composite, plane, activeBitplane);
      }
      // edges: Sobel edge map as a layer (gigglebitch glitch.py, sobel
      // mode, threshold 0.1). Computed on stem1 — the composite itself
      // is a per-pixel variable, not a texture, so its neighbourhood
      // can't be sampled; stem1 is the dominant layer (vol 1.0).
      // Dropped: scharr/prewitt/roberts/laplacian modes and invert.
      float activeEdges = uFxEdges;
      if (activeEdges > 0.01) {
        vec2 tx = vec2(1.0 / uResolution.x, 1.0 / uResolution.y);
        float e00 = luminance(texture2D(uStem1, displacedUv + vec2(-tx.x, -tx.y)).rgb);
        float e10 = luminance(texture2D(uStem1, displacedUv + vec2(0.0, -tx.y)).rgb);
        float e20 = luminance(texture2D(uStem1, displacedUv + vec2(tx.x, -tx.y)).rgb);
        float e01 = luminance(texture2D(uStem1, displacedUv + vec2(-tx.x, 0.0)).rgb);
        float e21 = luminance(texture2D(uStem1, displacedUv + vec2(tx.x, 0.0)).rgb);
        float e02 = luminance(texture2D(uStem1, displacedUv + vec2(-tx.x, tx.y)).rgb);
        float e12 = luminance(texture2D(uStem1, displacedUv + vec2(0.0, tx.y)).rgb);
        float e22 = luminance(texture2D(uStem1, displacedUv + vec2(tx.x, tx.y)).rgb);
        float gx = -e00 - 2.0 * e10 - e20 + e02 + 2.0 * e12 + e22;
        float gy = -e00 - 2.0 * e01 - e02 + e20 + 2.0 * e21 + e22;
        float mag = clamp(sqrt(gx * gx + gy * gy) / 5.657, 0.0, 1.0);
        mag = mag >= uEdgeThresh ? mag : 0.0;
        composite = mix(composite, vec3(mag), activeEdges);
      }

      // --- gigglebitch ports: previous-frame ops ---
      // The composite is a per-pixel variable, so effects that need to
      // sample the image at another UV read the feedback texture
      // (uFeedback) instead — one frame old, which is invisible at
      // 60fps inside a 2-4s envelope flash. All offsets are clamped
      // (the textures are CLAMP_TO_EDGE) and fetches are hoisted out
      // of divergent branches.
      // lcd: copies of the image, each rolled sideways and
      // channel-rotated, averaged (gigglebitch rust parity, copies=3,
      // offset=0.02). Copy i rolls by (i-1)*offset and rotates its
      // channels by i mod 3.
      float activeLcd = uFxLcd;
      if (activeLcd > 0.01) {
        vec3 lc0 = texture2D(uFeedback, clamp(uv + vec2(-uLcdOffset, 0.0), 0.001, 0.999)).rgb;
        vec3 lc1 = texture2D(uFeedback, uv).rgb;
        vec3 lc2 = texture2D(uFeedback, clamp(uv + vec2(uLcdOffset, 0.0), 0.001, 0.999)).rgb;
        vec3 lcd = (lc0 + vec3(lc1.g, lc1.b, lc1.r) + vec3(lc2.b, lc2.r, lc2.g)) / 3.0;
        composite = mix(composite, lcd, activeLcd);
      }
      // blur: gaussian soft focus (gigglebitch glitch.py, gaussian
      // mode, radius=8px). 9-tap box over the previous frame — the
      // current composite has no texture to sample. Dropped: box,
      // motion and radial modes (motion needs an angle, radial a
      // centre; gaussian is the default preset).
      float activeBlur = uFxBlur;
      if (activeBlur > 0.01) {
        vec3 blurred = vec3(0.0);
        for (int i = -1; i <= 1; i++) {
          for (int j = -1; j <= 1; j++) {
            blurred += texture2D(uFeedback, clamp(uv + vec2(float(i), float(j)) * uBlurRadius / uResolution, 0.001, 0.999)).rgb;
          }
        }
        composite = mix(composite, blurred / 9.0, activeBlur);
      }
      // channel_smear: one channel smeared along its row by taking the
      // max over a window (gigglebitch glitch.py, max mode, window=40).
      // The channel cycles red/green/blue every 2s (the gigglebitch
      // default is a random channel per application). 8 taps span the
      // window. Dropped: mean mode, column axis.
      float activeSmear = uFxChannelSmear;
      if (activeSmear > 0.01) {
        float chSel = mod(floor(uTime * 0.5), 3.0);
        float best = 0.0;
        for (int k = 0; k < 8; k++) {
          vec3 tap = texture2D(uFeedback, clamp(uv + vec2(float(k) * uSmearWindow / 7.0 / uResolution.x, 0.0), 0.001, 0.999)).rgb;
          float v = chSel < 0.5 ? tap.r : (chSel < 1.5 ? tap.g : tap.b);
          best = max(best, v);
        }
        vec3 smeared = composite;
        if (chSel < 0.5) smeared.r = best;
        else if (chSel < 1.5) smeared.g = best;
        else smeared.b = best;
        composite = mix(composite, smeared, activeSmear);
      }
      // block_displace: random blocks copied from elsewhere in the
      // image (gigglebitch glitch.py, blocks=8). A block grid hashed
      // against time: ~15% of blocks sample a hash-offset position.
      // Dropped: the exact random block sizes/positions (the shader
      // works on a fixed grid instead).
      float activeBlock = uFxBlockDisplace;
      if (activeBlock > 0.01) {
        vec2 grid = vec2(uBlockGrid, uBlockGrid * 0.75);
        vec2 block = floor(uv * grid);
        float bt = floor(uTime * 2.0);
        float bh = hash(block + bt);
        vec2 off = vec2(hash(block + bt + 1.0) - 0.5, hash(block + bt + 2.0) - 0.5) * 0.25 * step(0.85, bh);
        vec3 displaced = texture2D(uFeedback, clamp(uv + off, 0.001, 0.999)).rgb;
        composite = mix(composite, displaced, activeBlock);
      }
      // row_echo: rows copied downward to echo rows below them
      // (gigglebitch glitch.py, echoes=6, max_gap=60px). A row is an
      // echo target when its hash clears 0.92; it shows the row
      // 1-7 rows above (gap param in px, 8px rows).
      float activeEcho = uFxRowEcho;
      if (activeEcho > 0.01) {
        float rowH = 8.0 / uResolution.y;
        float row = floor(uv.y / rowH);
        float et = floor(uTime * 0.5);
        float isEcho = step(0.92, hash(vec2(row, et)));
        float gapRows = 1.0 + floor(hash(vec2(row, et + 3.0)) * max(1.0, uEchoGap / 8.0));
        vec3 echoed = texture2D(uFeedback, clamp(vec2(uv.x, uv.y - gapRows * rowH), 0.001, 0.999)).rgb;
        composite = mix(composite, mix(composite, echoed, isEcho), activeEcho);
      }
      // scan: a horizontal band smeared along its angle (gigglebitch
      // rust parity, band=48px, length=120px, angle=0). The band
      // position is hashed every 2s so it doesn't flicker per frame.
      // 5 taps span ~2× the length — the rust version averages 241.
      float activeScan = uFxScan;
      if (activeScan > 0.01) {
        float bandH = uScanBand / uResolution.y;
        float bandY = hash(vec2(floor(uTime * 0.5), 1.0));
        float inBand = 1.0 - smoothstep(0.0, bandH * 0.5, abs(uv.y - bandY));
        vec3 acc = vec3(0.0);
        for (int k = -2; k <= 2; k++) {
          acc += texture2D(uFeedback, clamp(uv + vec2(float(k) * uScanLength * 0.5 / uResolution.x, 0.0), 0.001, 0.999)).rgb;
        }
        composite = mix(composite, mix(composite, acc / 5.0, inBand), activeScan);
      }

      float activeAscii = uFxAscii;
      if (uMouseMode == 10) activeAscii = max(activeAscii, brushInfluence);
      if (activeAscii > 0.01) {
        vec2 targetUv = uv;

        // Aspect-ratio corrected mouse vector
        vec2 toMouse = uv - uMousePos;
        toMouse.y *= uResolution.y / uResolution.x;
        float distToMouse = length(toMouse);
        float mouseProximity = smoothstep(0.42, 0.0, distToMouse);

        // 1. FREEFORM FLUID DRIFT (Layout Mode 1)
        if (uAsciiLayout == 1) {
          float lCenter = luminance(composite);
          vec2 flowWave = vec2(
            sin(uv.y * 28.0 + uTime * 1.2 + lCenter * 4.0),
            cos(uv.x * 28.0 - uTime * 1.2 + lCenter * 4.0)
          );
          targetUv += flowWave * (0.015 + uAsciiScatter * 0.035);
        }

        // 2. GLITCHÉ MOUSE INTERACTIVE BREAK-APART & ZOOM (Layout Mode 2, or mouse click/drag in mode 1)
        if (uAsciiLayout == 2 || (uAsciiLayout == 1 && (uMouseClickWave > 0.01 || length(uMouseVel) > 0.05))) {
          // Dynamic zoom inward/outward as mouse moves or clicks
          float dynamicZoom = 1.0 + (uMouseClickWave * 2.2 + length(uMouseVel) * 0.45) * mouseProximity;
          vec2 zoomed = uMousePos + (uv - uMousePos) * dynamicZoom;

          // Radial shattering & fragmentation off the grid lines
          vec2 radialOut = normalize((uv - uMousePos) + vec2(0.0001));
          zoomed += radialOut * mouseProximity * (0.04 + uAsciiScatter * 0.09) * (1.0 + uMouseClickWave * 1.8);

          targetUv = mix(targetUv, zoomed, mouseProximity * 0.95);
        }

        vec2 cellSizeVec = vec2(uAsciiCellSize, uAsciiCellSize * 1.6);
        vec2 cellCount = uResolution / cellSizeVec;
        vec2 cellIndex = floor(targetUv * cellCount);
        vec2 cellUv = fract(targetUv * cellCount);

        // Individual cell break-apart / jitter in non-strict modes
        if (uAsciiLayout > 0 && uAsciiScatter > 0.02) {
          float jitter = hash(cellIndex) - 0.5;
          cellUv += jitter * 0.28 * uAsciiScatter;
          cellUv = clamp(cellUv, 0.0, 1.0);
        }

        vec2 cellCenterUv = clamp((cellIndex + 0.5) / cellCount, 0.0, 1.0);

        // Sample true composite multi-track image color at cell center
        vec3 cellColor = composite;
        vec3 stemBase = texture2D(uStem1, cellCenterUv).rgb * uVol1;
        float cellLuma = clamp(luminance(mix(cellColor, stemBase, 0.4)), 0.0, 0.999);

        // TONE FOCUS FILTER (Shadows vs Highlights vs Full Range)
        float toneMask = 1.0;
        if (uAsciiToneFocus == 1) {
          // Shadows Focus: ASCII characters prioritize dark shadows & contours
          toneMask = smoothstep(0.58, 0.12, cellLuma);
        } else if (uAsciiToneFocus == 2) {
          // Highlights Focus: ASCII characters prioritize bright highlights & peaks
          toneMask = smoothstep(0.35, 0.80, cellLuma);
        }

        float charIdx = asciiCharIndex(cellLuma, cellColor, cellIndex);
        vec2 atlasUv = vec2((charIdx + cellUv.x) / uAsciiCharCount, cellUv.y);
        float glyphAlpha = texture2D(uAsciiAtlas, atlasUv).a;

        // COLOR PALETTES (Default: 0 = Matching Image Colors)
        vec3 asciiColor = cellColor * 1.45; // Mode 0: Full color image matching
        if (uAsciiColorMode == 1) {
          // Shadows Contour Palette: Deep obsidian/cyan contour tint
          asciiColor = mix(vec3(0.04, 0.08, 0.16), cellColor * 1.8, glyphAlpha);
        } else if (uAsciiColorMode == 2) {
          // Highlights Radiant Bloom: Specular gold/amber bloom
          asciiColor = mix(cellColor, vec3(1.0, 0.92, 0.75) * 1.7, glyphAlpha);
        } else if (uAsciiColorMode == 3) {
          asciiColor = vec3(0.0, 0.92, 1.0); // Electric Cyan
        } else if (uAsciiColorMode == 4) {
          asciiColor = vec3(1.0, 0.68, 0.0); // Retro Amber
        } else if (uAsciiColorMode == 5) {
          asciiColor = vec3(0.0, 1.0, 0.4); // Matrix Green
        } else if (uAsciiColorMode == 6) {
          asciiColor = vec3(0.95, 0.95, 0.95); // Crisp White
        }

        vec3 asciiOverlay = mix(cellColor * 0.18, asciiColor, glyphAlpha);
        float asciiStrength = activeAscii * toneMask * 0.92;
        composite = mix(composite, asciiOverlay, asciiStrength);
      }

      // ghost_ascii: glyphs stamped over a DIMMED base (gigglebitch
      // ascii.py — base * dim, glyph mask replaces the dimmed base
      // where glyphs are). Same atlas as ascii, fixed grid layout,
      // full-colour glyphs; cell/dim/opacity are the params. Unlike
      // ascii it never drifts or scatters — it just haunts.
      float activeGhost = uFxGhostAscii;
      if (activeGhost > 0.01) {
        vec2 gCellSizeVec = vec2(uGhostCellSize, uGhostCellSize * 1.6);
        vec2 gCellCount = uResolution / gCellSizeVec;
        vec2 gCellIndex = floor(uv * gCellCount);
        vec2 gCellUv = fract(uv * gCellCount);
        vec2 gCellCenterUv = clamp((gCellIndex + 0.5) / gCellCount, 0.0, 1.0);
        vec3 gCellColor = composite;
        float gLuma = clamp(luminance(gCellColor), 0.0, 0.999);
        float gCharIdx = asciiCharIndex(gLuma, gCellColor, gCellIndex);
        vec2 gAtlasUv = vec2((gCharIdx + gCellUv.x) / uAsciiCharCount, gCellUv.y);
        float gGlyphAlpha = texture2D(uAsciiAtlas, gAtlasUv).a;
        float gMask = step(0.02, gGlyphAlpha) * uGhostOpacity;
        vec3 gGlyphs = gCellColor * 1.45 * gGlyphAlpha;
        vec3 ghosted = composite * uGhostDim * (1.0 - gMask) + gGlyphs * gMask;
        composite = mix(composite, ghosted, activeGhost);
      }

      float persistence = clamp(totalMosh * 0.55, 0.0, 0.82);
      vec3 finalColor = mix(composite, prevFrame.rgb, persistence * (1.0 - uGlitchBurst * 0.5));

      float scanline = sin(uv.y * uResolution.y * 1.5) * 0.02;
      finalColor -= scanline;

      if (activeCrt > 0.01) {
        float vignette = uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y);
        finalColor *= clamp(pow(16.0 * vignette, 0.25 * uCrtCurvature), 0.0, 1.0);
      }

      gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), 1.0);
    }
  `;

  // --- Dynamic Bitmap ASCII Font Atlas ---
  class AsciiAtlasGenerator {
    constructor(gl) {
      this.gl = gl;
      this.canvas = document.createElement('canvas');
      this.ctx = this.canvas.getContext('2d');
      this.texture = gl.createTexture();
      this.charCount = 10;
      this.glyphWidth = 32;
      this.glyphHeight = 52;
    }

    generate(paletteChars) {
      const gl = this.gl;
      const chars = paletteChars.split('');
      this.charCount = chars.length;

      this.canvas.width = this.glyphWidth * this.charCount;
      this.canvas.height = this.glyphHeight;

      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = `bold ${Math.floor(this.glyphHeight * 0.72)}px "Consolas", "Courier New", monospace`;
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';

      for (let i = 0; i < chars.length; i++) {
        const x = i * this.glyphWidth + this.glyphWidth * 0.5;
        const y = this.glyphHeight * 0.5;
        this.ctx.fillText(chars[i], x, y);
      }

      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.canvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    // ink coverage of one glyph, 0..1, drawn with the same font the
    // atlas uses — so the ordering is self-consistent with the glyphs
    // actually drawn. a scratch canvas, so measuring never disturbs
    // the atlas canvas.
    measureInk(ch) {
      if (!this.scratch) {
        this.scratch = document.createElement('canvas');
        this.scratch.width = this.glyphWidth;
        this.scratch.height = this.glyphHeight;
        this.scratchCtx = this.scratch.getContext('2d');
      }
      const ctx = this.scratchCtx;
      ctx.clearRect(0, 0, this.glyphWidth, this.glyphHeight);
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.floor(this.glyphHeight * 0.72)}px "Consolas", "Courier New", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, this.glyphWidth * 0.5, this.glyphHeight * 0.5);
      const data = ctx.getImageData(0, 0, this.glyphWidth, this.glyphHeight).data;
      let ink = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 0) ink++;
      return ink / (this.glyphWidth * this.glyphHeight);
    }

    // density ordering (gigglebitch palette.rs: density_order): sort
    // a palette string by measured ink, ascending, so an alphabet
    // orders itself. space always stays first (it means "draw
    // nothing" and is the legitimate darkest character). duplicates
    // collapse. zero-ink glyphs are dropped: the font cannot draw
    // them, so keeping them would eat a slice of the brightness
    // range with blank glyphs. cached per raw string — the measure
    // is the same every time.
    densityOrder(paletteChars) {
      if (!this.densityCache) this.densityCache = new Map();
      const cached = this.densityCache.get(paletteChars);
      if (cached !== undefined) return cached;
      const seen = [];
      for (const ch of paletteChars) if (!seen.includes(ch)) seen.push(ch);
      let ordered = '';
      if (seen.includes(' ')) ordered += ' ';
      const rest = seen.filter((c) => c !== ' ');
      const scored = rest
        .map((ch, i) => ({ ink: this.measureInk(ch), idx: i, ch }))
        .filter((s) => s.ink > 0);
      scored.sort((a, b) => (a.ink - b.ink) || (a.idx - b.idx));
      for (const s of scored) ordered += s.ch;
      this.densityCache.set(paletteChars, ordered);
      return ordered;
    }
  }

  // --- Envelope Generator ---
  class FxEnvelope {
    constructor(name, config = {}) {
      this.name = name;
      this.intensity = config.intensity !== undefined ? config.intensity : 0.8;
      this.decayTime = config.decayTime !== undefined ? config.decayTime : 3.5;
      this.latch = config.latch || false;
      this.currentValue = this.latch ? this.intensity : 0.0;
      this.params = config.params || {};
    }

    trigger() {
      this.currentValue = this.intensity;
    }

    toggleLatch() {
      this.latch = !this.latch;
      this.currentValue = this.latch ? this.intensity : 0.0;
      return this.latch;
    }

    update(dt) {
      if (this.latch) {
        this.currentValue = this.intensity;
      } else if (this.currentValue > 0.001) {
        const rate = 1.0 / Math.max(0.1, this.decayTime);
        this.currentValue = Math.max(0.0, this.currentValue - dt * rate * this.intensity);
      } else {
        this.currentValue = 0.0;
      }
      return this.currentValue;
    }
  }

  // --- Low-Frequency Oscillator (LFO) Engine ---
  class LfoEngine {
    constructor() {
      this.enabled = true;
      this.depth = 0.45;
      this.target = 'all'; // 'all', 'mosh', 'stems', 'glitch'
      this.phase = 0.0;
      this.shValue = 0.0;
      this.shTimer = 0.0;
      this.shInterval = 2.5; // seconds
    }

    update(dt) {
      if (!this.enabled || this.depth <= 0.001) return;
      this.phase += dt;
      this.shTimer += dt;
      if (this.shTimer >= this.shInterval) {
        this.shTimer = 0.0;
        this.shValue = (Math.random() - 0.5) * 2.0;
      }
    }

    getSine(freq = 0.08) {
      return Math.sin(this.phase * freq * Math.PI * 2);
    }

    getTriangle(freq = 0.05) {
      const p = (this.phase * freq) % 1.0;
      return (Math.abs(p - 0.5) * 4.0) - 1.0;
    }

    getWander(freq = 0.035) {
      return Math.sin(this.phase * freq) * 0.6 + Math.cos(this.phase * freq * 1.618) * 0.4;
    }

    getSampleHold() {
      return this.shValue;
    }
  }

  // --- Auto-Pilot VJ & Scene Playlist Manager ---
  class PlaylistVJEngine {
    constructor(sequencer, director, renderer, library) {
      this.sequencer = sequencer;
      this.director = director;
      this.renderer = renderer;
      this.library = library;

      this.mode = 'loop'; // 'loop', 'playlist', 'generative'
      this.playlistKeys = ['cyberpunk', 'vhs_ghost', 'glitchstorm', 'canibus_flow'];
      this.playlistIndex = 0;
      this.generativeTimer = 0.0;
      this.generativeDuration = 20.0;
    }

    setMode(newMode) {
      this.mode = newMode;
      const vjBadge = document.getElementById('vj-status-badge');
      const btnVJ = document.getElementById('btn-toggle-autovj');
      const selectPlayMode = document.getElementById('select-playback-mode');

      if (selectPlayMode) selectPlayMode.value = newMode;

      if (newMode === 'generative') {
        if (vjBadge) {
          vjBadge.textContent = 'VJ: AUTO-PILOT';
          vjBadge.classList.add('active');
        }
        if (btnVJ) {
          btnVJ.classList.add('btn-accent');
          btnVJ.textContent = isNarrowLayout() ? '🎲' : '🎲 Auto-VJ: ON';
        }
        this.generativeTimer = this.generativeDuration; // trigger immediate burst
        this.sequencer.pause();
      } else if (newMode === 'playlist') {
        if (vjBadge) {
          vjBadge.textContent = 'VJ: PLAYLIST';
          vjBadge.classList.add('active');
        }
        if (btnVJ) {
          btnVJ.classList.remove('btn-accent');
          btnVJ.textContent = isNarrowLayout() ? '🎲' : '🎲 Auto-VJ';
        }
        this.loadPlaylistItem(this.playlistIndex);
      } else {
        // loop
        if (vjBadge) {
          vjBadge.textContent = 'VJ: STANDBY';
          vjBadge.classList.remove('active');
        }
        if (btnVJ) {
          btnVJ.classList.remove('btn-accent');
          btnVJ.textContent = isNarrowLayout() ? '🎲' : '🎲 Auto-VJ';
        }
      }
    }

    loadPlaylistItem(index) {
      const key = this.playlistKeys[index % this.playlistKeys.length];
      const dslEditor = document.getElementById('dsl-script-editor');
      const selectSeqPresets = document.getElementById('select-seq-presets');

      if (SCENE_PRESETS[key] && dslEditor) {
        dslEditor.value = SCENE_PRESETS[key];
        updateLineNumbers();
        this.sequencer.parseDSL(dslEditor.value);
        this.sequencer.reset();
        this.sequencer.play();
        if (selectSeqPresets) selectSeqPresets.value = key;
        this.renderer.triggerGlitchBurst();
      }
    }

    onSceneEnded() {
      if (this.mode === 'playlist') {
        this.playlistIndex = (this.playlistIndex + 1) % this.playlistKeys.length;
        this.loadPlaylistItem(this.playlistIndex);
      } else if (this.mode === 'loop') {
        this.sequencer.reset();
        this.sequencer.play();
      }
    }

    update(dt) {
      if (this.mode === 'generative') {
        this.generativeTimer += dt;
        if (this.generativeTimer >= this.generativeDuration) {
          this.generativeTimer = 0.0;
          this.composeGenerativeScene();
        }
      }
    }

    composeGenerativeScene() {
      const fadeStyles = [0, 1, 2, 3];
      const selectedFade = fadeStyles[Math.floor(Math.random() * fadeStyles.length)];
      this.director.fadeStyle = selectedFade;

      const dur = 16 + Math.floor(Math.random() * 16);
      this.generativeDuration = dur;

      const targetStem1 = Math.floor(Math.random() * 3);
      const pref1 = targetStem1 === 0 ? 'landscape' : (targetStem1 === 1 ? 'square' : 'portrait');
      this.director.swapStem(targetStem1, pref1);

      if (Math.random() > 0.4) {
        const targetStem2 = (targetStem1 + 1) % 3;
        const pref2 = targetStem2 === 0 ? 'landscape' : (targetStem2 === 1 ? 'square' : 'portrait');
        setTimeout(() => this.director.swapStem(targetStem2, pref2), 3500);
      }

      // ASCII transformation
      const palIdx = Math.floor(Math.random() * ASCII_PALETTES.length);
      const chosenColor = Math.floor(Math.random() * 5);
      const asciiEnv = this.renderer.fx.ascii;
      asciiEnv.params.paletteIndex = palIdx;
      asciiEnv.params.colorMode = chosenColor;
      asciiEnv.params.cellSize = 11.0 + Math.random() * 10.0;
      this.renderer.applyAsciiPalette();

      // Fx pool is director.fxKeys, so the embed `fx=` option can narrow
      // the pool (auto-fx-on-beat already picks from the same list).
      // Unfiltered it is the same twenty-seven fx.
      const fxCandidates = this.director.fxKeys;
      const chosenFx = fxCandidates[Math.floor(Math.random() * fxCandidates.length)];
      this.renderer.triggerFx(chosenFx);
      this.renderer.triggerGlitchBurst();
    }
  }

  // --- DSL Parser & Scene Sequencer Engine ---
  class GlitchSequencer {
    constructor(director, renderer) {
      this.director = director;
      this.renderer = renderer;
      this.playlistVJ = null;

      this.isPlaying = false;
      this.isLooping = true;
      this.currentTime = 0.0;
      this.duration = 24.0;
      this.cues = [];
      this.activeCues = new Set();
      this.ramps = []; // Volume / param interpolations
    }

    parseDSL(scriptText) {
      const lines = scriptText.split('\n');
      this.cues = [];
      this.duration = 24.0;

      for (let rawLine of lines) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;

        if (line.startsWith('duration')) {
          const match = line.match(/duration\s+([\d.]+)/i);
          if (match) this.duration = parseFloat(match[1]);
          continue;
        }

        if (line.startsWith('fade_style')) {
          const style = line.split(/\s+/)[1];
          const styleMap = { perlin: 0, macroblock: 1, blend_if: 2, slitscan: 3 };
          if (styleMap[style] !== undefined) this.director.fadeStyle = styleMap[style];
          continue;
        }

        if (line.startsWith('mosh_smear')) {
          const match = line.match(/mosh_smear\s+([\d.]+)/i);
          if (match) this.director.moshAmount = parseFloat(match[1]);
          continue;
        }

        // Timeline Cue Format: @ MM:SS[.S] target action [params]
        if (line.startsWith('@')) {
          const parts = line.substring(1).trim().split(/\s+/);
          const timeStr = parts[0];
          const target = parts[1];
          const actionAndParams = parts.slice(2).join(' ');

          let seconds = 0;
          if (timeStr.includes(':')) {
            const [m, s] = timeStr.split(':');
            seconds = parseFloat(m) * 60 + parseFloat(s);
          } else {
            seconds = parseFloat(timeStr);
          }

          this.cues.push({
            time: seconds,
            target,
            action: actionAndParams,
            raw: line,
            fired: false
          });
        }
      }

      this.cues.sort((a, b) => a.time - b.time);
      console.log(`[Sequencer] Parsed script: ${this.cues.length} cues, duration ${this.duration}s`);
    }

    play() {
      this.isPlaying = true;
      this.director.isAutonomous = false; // Script takes over autonomous conductor
      document.getElementById('seq-status-badge').textContent = 'DSL: PLAYING';
      document.getElementById('seq-status-badge').classList.add('playing');
      document.getElementById('btn-seq-play').textContent = isNarrowLayout() ? '⏸' : '⏸ PAUSE';
    }

    pause() {
      this.isPlaying = false;
      document.getElementById('seq-status-badge').textContent = 'DSL: PAUSED';
      document.getElementById('seq-status-badge').classList.remove('playing');
      document.getElementById('btn-seq-play').textContent = isNarrowLayout() ? '▶' : '▶ PLAY';
    }

    reset() {
      this.currentTime = 0.0;
      this.cues.forEach(c => c.fired = false);
      this.ramps = [];
    }

    tick(dt) {
      if (!this.isPlaying) return;

      this.currentTime += dt;

      // Check loop / end of sequence
      if (this.currentTime >= this.duration) {
        if (this.playlistVJ && this.playlistVJ.mode !== 'loop') {
          this.playlistVJ.onSceneEnded();
        } else if (this.isLooping) {
          this.reset();
        } else {
          this.pause();
          return;
        }
      }

      // Execute timeline cues
      for (const cue of this.cues) {
        if (!cue.fired && this.currentTime >= cue.time) {
          cue.fired = true;
          this.executeCue(cue);
        }
      }

      // Progress active smooth parameter ramps
      for (let i = this.ramps.length - 1; i >= 0; i--) {
        const ramp = this.ramps[i];
        ramp.elapsed += dt;
        const progress = Math.min(1.0, ramp.elapsed / ramp.duration);
        const currentVal = ramp.from + (ramp.to - ramp.from) * progress;

        ramp.setter(currentVal);

        if (progress >= 1.0) {
          this.ramps.splice(i, 1);
        }
      }

      // Update UI Progress Bar & Playhead
      const progressPercent = Math.min(100, (this.currentTime / this.duration) * 100);
      const fillBar = document.getElementById('timeline-progress');
      if (fillBar) fillBar.style.width = `${progressPercent}%`;

      const playhead = document.getElementById('seq-playhead-time');
      if (playhead) {
        const curM = Math.floor(this.currentTime / 60);
        const curS = (this.currentTime % 60).toFixed(1).padStart(4, '0');
        const durM = Math.floor(this.duration / 60);
        const durS = (this.duration % 60).toFixed(1).padStart(4, '0');
        playhead.textContent = `${curM}:${curS} / ${durM}:${durS}`;
      }
    }

    executeCue(cue) {
      const { target, action } = cue;

      // Handle Stems
      if (target.startsWith('stem')) {
        const stemIdx = parseInt(target.replace('stem', ''), 10) - 1;
        if (stemIdx >= 0 && stemIdx < 3) {
          if (action.includes('vol=')) {
            const v = parseFloat(action.match(/vol=([\d.]+)/)[1]);
            this.director.stems[stemIdx].vol = v;
            const slider = document.getElementById(`stem-${stemIdx + 1}-vol`);
            const valSpan = document.getElementById(`stem-${stemIdx + 1}-vol-val`);
            if (slider) slider.value = v;
            if (valSpan) valSpan.textContent = `${Math.round(v * 100)}%`;
          }

          if (action.includes('ramp_vol=')) {
            const to = parseFloat(action.match(/ramp_vol=([\d.]+)/)[1]);
            const durMatch = action.match(/time=([\d.]+)/);
            const rampDur = durMatch ? parseFloat(durMatch[1]) : 2.0;
            const from = this.director.stems[stemIdx].vol;

            this.ramps.push({
              from, to, duration: rampDur, elapsed: 0,
              setter: (v) => {
                this.director.stems[stemIdx].vol = v;
                const slider = document.getElementById(`stem-${stemIdx + 1}-vol`);
                if (slider) slider.value = v;
              }
            });
          }

          if (action.includes('solo=')) {
            const isSolo = action.includes('solo=true');
            this.director.stems[stemIdx].solo = isSolo;
            const btn = document.querySelector(`.btn-solo[data-stem="${stemIdx + 1}"]`);
            if (btn) btn.classList.toggle('active', isSolo);
          }

          if (action.includes('load=') || action.includes('swap=')) {
            const pref = action.includes('landscape') ? 'landscape' : (action.includes('square') ? 'square' : 'portrait');
            this.director.swapStem(stemIdx, pref);
          }
        }
      }

      // Handle Mosh Commands
      else if (target === 'mosh') {
        if (action.includes('burst')) {
          this.renderer.triggerGlitchBurst();
        } else if (action.includes('smear=')) {
          const v = parseFloat(action.match(/smear=([\d.]+)/)[1]);
          this.director.moshAmount = v;
          const slider = document.getElementById('param-mosh');
          if (slider) slider.value = v;
        }
      }

      // Handle Glitch FX
      else if (target.startsWith('fx.')) {
        const fxKey = target.replace('fx.', '');
        const env = this.renderer.fx[fxKey];
        if (env) {
          if (action.includes('trigger')) {
            if (action.includes('intensity=')) env.intensity = parseFloat(action.match(/intensity=([\d.]+)/)[1]);
            if (action.includes('decay=')) env.decayTime = parseFloat(action.match(/decay=([\d.]+)/)[1]);

            // Custom params
            if (fxKey === 'ascii') {
              // palette_mode= is parsed BEFORE palette=: the mode
              // decides how the atlas is built, so it has to be set
              // before applyAsciiPalette runs at the end of this block.
              if (action.includes('palette_mode=')) {
                const modeStr = action.match(/palette_mode=(\w+)/)[1];
                if (ASCII_MODE_NAMES[modeStr] !== undefined) env.params.mode = ASCII_MODE_NAMES[modeStr];
              }
              if (action.includes('palette=')) {
                const palId = action.match(/palette=([\w-]+)/)[1];
                if (palId === 'random') {
                  env.params.paletteIndex = Math.floor(Math.random() * ASCII_PALETTES.length);
                } else {
                  const foundIdx = ASCII_PALETTES.findIndex(p => p.id === palId);
                  if (foundIdx !== -1) env.params.paletteIndex = foundIdx;
                }
              }
              if (action.includes('color=')) {
                const colorStr = action.match(/color=(\w+)/)[1];
                // fixed Dec 10 2026: the old map (green:0, cyan:1,
                // amber:2, white:3, fullcolor:4) contradicted both
                // the shader and the UI panel — color=white rendered
                // cyan, color=fullcolor rendered amber. the names
                // now mean what the shader does: 0 full color,
                // 1 shadows contour, 2 highlights bloom, 3 cyan,
                // 4 amber, 5 green, 6 white.
                const colorMap = { fullcolor: 0, shadows: 1, highlights: 2, cyan: 3, amber: 4, green: 5, white: 6 };
                if (colorMap[colorStr] !== undefined) env.params.colorMode = colorMap[colorStr];
              }
              if (action.includes('cell=')) {
                env.params.cellSize = parseFloat(action.match(/cell=([\d.]+)/)[1]);
              }
              if (action.includes('layout=')) {
                if (action.includes('freeform')) env.params.layout = 1;
                else if (action.includes('break') || action.includes('zoom')) env.params.layout = 2;
                else if (action.includes('grid')) env.params.layout = 0;
              }
              if (action.includes('scatter=')) {
                env.params.scatter = parseFloat(action.match(/scatter=([\d.]+)/)[1]);
              }
              if (action.includes('focus=')) {
                if (action.includes('shadows')) env.params.toneFocus = 1;
                else if (action.includes('highlights')) env.params.toneFocus = 2;
                else env.params.toneFocus = 0;
              }
            } else if (fxKey === 'pixelsort') {
              if (action.includes('dir=')) env.params.dir = action.includes('horizontal') ? 1 : 0;
              if (action.includes('thresh=')) env.params.thresh = parseFloat(action.match(/thresh=([\d.]+)/)[1]);
            } else if (fxKey === 'crt') {
              if (action.includes('curvature=')) env.params.curvature = parseFloat(action.match(/curvature=([\d.]+)/)[1]);
            }

            // Generic param overrides: any numeric param the envelope
            // declares can be set from the DSL (fx.pixelate trigger
            // size=12 ...). This also fixes the older keys — jpeg
            // blockSize, dither levels and slitscan speed were named
            // in the scene presets but never actually parsed.
            if (env.params) {
              for (const p of Object.keys(env.params)) {
                const m = action.match(new RegExp(p + '=([\\d.]+)'));
                if (m) env.params[p] = parseFloat(m[1]);
              }
              if (action.includes('axis=')) {
                const am = action.match(/axis=(\w+)/);
                if (am && env.params.axis !== undefined) env.params.axis = am[1] === 'vertical' ? 1 : 0;
              }
            }

            // the atlas depends on the palette AND the mode, and the
            // generic loop above can set mode= after the palette was
            // parsed — so the atlas is (re)built once here, with the
            // final values, instead of inside the palette= parse.
            if (fxKey === 'ascii' && (action.includes('palette=') || action.includes('palette_mode=') || action.includes('mode='))) {
              this.renderer.applyAsciiPalette();
            }

            env.trigger();
          } else if (action.includes('latch=')) {
            env.latch = action.includes('latch=true');
          }
        }
      }
    }
  }

  // --- Live Performance Recorder ---
  class PerformanceRecorder {
    constructor(sequencer) {
      this.sequencer = sequencer;
      this.isRecording = false;
      this.startTime = 0;
      this.events = [];
    }

    start() {
      this.isRecording = true;
      this.startTime = performance.now();
      this.events = [];

      document.getElementById('seq-status-badge').textContent = 'DSL: RECORDING';
      document.getElementById('seq-status-badge').classList.add('recording');
      document.getElementById('btn-seq-record').classList.add('recording');
      document.getElementById('btn-seq-record').textContent = '⏹ STOP';
    }

    stop() {
      this.isRecording = false;
      const totalSeconds = Math.max(8.0, (performance.now() - this.startTime) * 0.001);

      document.getElementById('seq-status-badge').textContent = 'DSL: IDLE';
      document.getElementById('seq-status-badge').classList.remove('recording');
      document.getElementById('btn-seq-record').classList.remove('recording');
      document.getElementById('btn-seq-record').textContent = '⏺ REC';

      // Compile events into clean DSL script
      let dsl = `# Live Performance Session\n# Recorded on: ${new Date().toLocaleTimeString()}\nduration ${Math.ceil(totalSeconds)}s\n\n`;

      for (const ev of this.events) {
        const m = Math.floor(ev.t / 60);
        const s = (ev.t % 60).toFixed(1).padStart(4, '0');
        dsl += `@ ${m}:${s} ${ev.target} ${ev.action}\n`;
      }

      const editor = document.getElementById('dsl-script-editor');
      if (editor) {
        editor.value = dsl;
        updateLineNumbers();
      }

      // Auto-load recorded script into sequencer
      this.sequencer.parseDSL(dsl);

      // Open orchestrator drawer to inspect
      document.getElementById('orchestrator-drawer').classList.remove('collapsed');
      document.getElementById('btn-toggle-script').classList.add('active');
    }

    logEvent(target, action) {
      if (!this.isRecording) return;
      const t = (performance.now() - this.startTime) * 0.001;
      this.events.push({ t, target, action });
    }
  }

  // --- Audio Reactivity Engine ---
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.analyser = null;
      this.dataArray = null;
      this.source = null;
      this.stream = null;
      this.mode = 'off'; // 'off', 'mic', 'system', 'lively'
      this.gain = 0.6;
      this.noiseFloor = 0.06; // Ignore quiet background/room hum

      this.bass = 0.0;
      this.mid = 0.0;
      this.treble = 0.0;

      this.beatArmed = true;
      this.prevBins = null;
      this.hasPrevBins = false;
      this.midHistory = [];
      this.snareArmed = true;
      this.snarePeak = 0;
      this.isBeat = false;
      this.beatCooldown = 0.0;

      // Lively Wallpaper Native System Audio Hook
      window.livelyAudioListener = (audioArray) => {
        if (!audioArray || audioArray.length < 8) return;
        this.mode = 'lively';
        let b = 0, m = 0, t = 0;
        const len = audioArray.length;
        const bCount = Math.floor(len * 0.1);
        const mCount = Math.floor(len * 0.4);

        for (let i = 0; i < bCount; i++) b += audioArray[i];
        for (let i = bCount; i < bCount + mCount; i++) m += audioArray[i];
        for (let i = bCount + mCount; i < len; i++) t += audioArray[i];

        this.bass = Math.min(1.0, (b / Math.max(1, bCount)) * this.gain * 1.5);
        this.mid = Math.min(1.0, (m / Math.max(1, mCount)) * this.gain * 1.5);
        this.treble = Math.min(1.0, (t / Math.max(1, len - bCount - mCount)) * this.gain * 1.5);

        const badge = document.getElementById('audio-status-badge');
        if (badge && !badge.classList.contains('active')) {
          badge.textContent = 'AUDIO: LIVELY NATIVE';
          badge.classList.add('active');
        }
      };

      // External embed feed (la.playa visualizer): the embedder posts
      // frequency bins (128 bytes/frame, same shape as an analyser's
      // getByteFrequencyData) and this stores the latest frame. Mode
      // 'external' runs the SAME band math + beat detection as the mic
      // path below, so auto-fx-on-beat behaves identically to mic mode.
      this.externalArray = null;
      this.externalLastFeed = 0;
    }

    feedExternal(array) {
      if (!array || array.length < 8) return;
      this.externalArray = array;
      this.externalLastFeed = performance.now();
      if (this.mode !== 'external') {
        this.mode = 'external';
        const badge = document.getElementById('audio-status-badge');
        if (badge) {
          badge.textContent = 'AUDIO: EXTERNAL';
          badge.classList.add('active');
        }
      }
    }

    async initContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.82;
        this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      }
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
    }

    async startMic() {
      try {
        await this.initContext();
        if (this.stream) this.stop();
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          console.warn('[Audio] getUserMedia not supported in this environment');
          return false;
        }
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: false,
              noiseSuppression: false,
              autoGainControl: false
            },
            video: false
          });
        } catch (specErr) {
          // Fallback to basic audio constraint
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        }
        this.stream = stream;
        this.source = this.ctx.createMediaStreamSource(this.stream);
        this.source.connect(this.analyser);
        this.mode = 'mic';
        return true;
      } catch (err) {
        console.warn('[Audio] Mic access denied/unavailable:', err);
        return false;
      }
    }

    async startSystemAudio() {
      try {
        await this.initContext();
        if (this.stream) this.stop();
        this.stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        const audioTracks = this.stream.getAudioTracks();
        if (audioTracks.length === 0) {
          alert('No audio track selected in screen share dialog. Check "Share tab audio" or "Share system audio".');
          this.stop();
          return false;
        }
        this.source = this.ctx.createMediaStreamSource(this.stream);
        this.source.connect(this.analyser);
        this.mode = 'system';
        return true;
      } catch (err) {
        console.warn('[Audio] System audio access denied:', err);
        return false;
      }
    }

    stop() {
      if (this.stream) {
        this.stream.getTracks().forEach(track => track.stop());
        this.stream = null;
      }
      if (this.source) {
        this.source.disconnect();
        this.source = null;
      }
      this.externalArray = null;
      this.mode = 'off';
      this.bass = 0.0;
      this.mid = 0.0;
      this.treble = 0.0;
    }

    update() {
      if (this.mode === 'lively') {
        // 0.5, not 0.75: bass is capped by the gain (0.6 default).
        return { isBeat: this.bass > 0.5, bass: this.bass, mid: this.mid, treble: this.treble };
      }

      // Pick the bin source: the embedder's posted frames ('external') or
      // the mic/system analyser. Both are 128-byte frequency bins, so the
      // band math + beat detection below is identical for either source.
      let bins = null;
      if (this.mode === 'external') {
        // No fresh frame in 1.5s (player paused, tab hidden) → decay to
        // silence instead of freezing on the last frame's levels.
        if (!this.externalArray || performance.now() - this.externalLastFeed > 1500) {
          this.bass = 0.0;
          this.mid = 0.0;
          this.treble = 0.0;
          this.isBeat = false;
          return { isBeat: false, bass: 0, mid: 0, treble: 0 };
        }
        bins = this.externalArray;
      } else {
        if (!this.analyser || this.mode === 'off') {
          return { isBeat: false, bass: 0, mid: 0, treble: 0 };
        }
        this.analyser.getByteFrequencyData(this.dataArray);
        bins = this.dataArray;
      }

      let bSum = 0, mSum = 0, tSum = 0;
      const binCount = bins.length;
      const bassBins = 8;
      const midBins = 40;

      for (let i = 0; i < bassBins; i++) bSum += bins[i];
      for (let i = bassBins; i < bassBins + midBins; i++) mSum += bins[i];
      for (let i = bassBins + midBins; i < binCount; i++) tSum += bins[i];

      // Noise floor gate: strip low-level room noise/fan hum before multiplying gain
      const applyGate = (val) => {
        if (val < this.noiseFloor) return 0.0;
        return (val - this.noiseFloor) / (1.0 - this.noiseFloor);
      };

      const rawBass = applyGate(bSum / (bassBins * 255)) * this.gain;
      const rawMid = applyGate(mSum / (midBins * 255)) * this.gain;
      const rawTreble = applyGate(tSum / ((binCount - bassBins - midBins) * 255)) * this.gain;

      this.bass = Math.min(1.0, rawBass);
      this.mid = Math.min(1.0, rawMid);
      this.treble = Math.min(1.0, rawTreble);

      this.isBeat = false;
      // transient detection for kicks, not level detection. the bass
      // band's LEVEL cannot see a kick on top of a loud low end: the
      // floor is already high, so the kick is a small relative rise
      // and every ratio/rise gate rejects it — oz counted 20 kicks
      // in a row with nothing, while snares hit fine. a kick IS a
      // transient: the sub bins (0-3) jump in one frame and fall
      // back. spectral flux — the per-bin positive change, summed
      // over the sub band — fires on that jump and stays quiet while
      // a note sustains, because a sustained note has no flux after
      // its first frame. measured on the pipeline (player analyser
      // smoothing + gate + gain 0.6), steady state: a kick on a loud
      // floor reads ~0.18, a bass-note onset ~0.05, so the threshold
      // sits at 0.10. a kick that adds only ~0.25 over a loud floor
      // reads ~0.08 and stays below it — the honest limit of any
      // band method; nothing here separates drums from a mix.
      if (!this.prevBins || this.prevBins.length !== bins.length) {
        this.prevBins = new Uint8Array(bins.length);
        this.hasPrevBins = false;
      }
      let kickFlux = 0;
      if (this.hasPrevBins) {
        for (let i = 0; i < 4; i++) {
          const g = applyGate(bins[i] / 255) * this.gain;
          const pg = applyGate(this.prevBins[i] / 255) * this.gain;
          if (g > pg) kickFlux += g - pg;
        }
        kickFlux /= 4;
      }
      this.prevBins.set(bins);
      this.hasPrevBins = true;
      this.midHistory.push(this.mid);
      // 90 frames (~3s at 30fps): the average has to track the
      // section level, not the last second.
      if (this.midHistory.length > 90) this.midHistory.shift();

      const avgMid = this.midHistory.reduce((a, b) => a + b, 0) / this.midHistory.length;
      const prevMid = this.midHistory.length > 1
        ? this.midHistory[this.midHistory.length - 2] : 0;
      // the average is only a section level once the history has
      // warmed up (~1s). before that the first hit of a song would
      // fail every ratio gate against an average made of itself.
      const avgReady = this.midHistory.length >= 30;
      const now = performance.now();
      // a beat is an EDGE, not a level: it has to cross up through
      // the trigger from below (armed), so a sustained louder
      // section fires once at the step and then stays quiet instead
      // of re-firing every cooldown while the long average catches up.
      const kickAbove = kickFlux > 0.10;
      // a snare is the same shape one band up: a fast rise in the mid
      // band (bins 8-47, where the crack lives), with its own armed
      // edge and peak, and the same shared cooldown, so a kick and a
      // snare landing together fire once, not twice.
      const snareRising = this.mid - prevMid > 0.1 && (!avgReady || this.mid > avgMid * 1.2);
      const snareAbove = (this.mid > avgMid * 1.5 || snareRising) && this.mid > 0.2;
      const kickHit = kickAbove && this.beatArmed;
      const snareHit = snareAbove && this.snareArmed;
      // 180ms, not 320: with flux the cooldown only has to block the
      // (nonexistent) second frame of a transient, so 8th-note kicks
      // at 150bpm (200ms apart) still land. a kick 100ms after a
      // snare is the price — syncopation that tight still collides.
      if ((kickHit || snareHit) && now - this.beatCooldown > 180) {
        this.isBeat = true;
        this.beatCooldown = now;
        if (kickHit) this.beatArmed = false;
        if (snareHit) { this.snareArmed = false; this.snarePeak = this.mid; }
      } else {
        // flux returns to ~0 the frame after a transient, so the kick
        // re-arms as soon as the flux is low again — no peak tracking
        // needed. a sustained step has no flux after its first frame,
        // so it still fires once and settles.
        if (!this.beatArmed && kickFlux < 0.05) this.beatArmed = true;
        if (this.mid > this.snarePeak) this.snarePeak = this.mid;
        if (!this.snareArmed && (this.mid < this.snarePeak - 0.1 || this.mid < 0.2)) {
          this.snareArmed = true;
          this.snarePeak = 0;
        }
      }

      return { isBeat: this.isBeat, bass: this.bass, mid: this.mid, treble: this.treble };
    }
  }

  // --- Mouse Interaction & Glitch Brush Tracker ---
  class MouseTracker {
    constructor(canvas) {
      this.canvas = canvas;
      this.x = 0.5;
      this.y = 0.5;
      this.prevX = 0.5;
      this.prevY = 0.5;
      this.velX = 0.0;
      this.velY = 0.0;
      this.mode = 0; // 0: smear, 1: xray, 2: ripple, 3: off, 10+: brushes
      this.isDown = false;
      this.clickWave = 0.0;
      this.strength = 1.0;
      this.radius = 0.24;
      this.mirrorMode = 0; // 0: off, 1: vertical, 2: horizontal, 3: quad

      this.initEvents();
    }

    initEvents() {
      // Pointer events (not mouse-only): mouse, touch, and pen all go
      // through the same path, so a finger drag on a phone smears just
      // like a mouse drag on desktop. Touch/pen moves only count while
      // the pointer is down — hover tracking stays mouse-only, so a
      // touch scrolling a panel does not inject velocity into the shader.
      window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' && !this.isDown) return;
        const rect = this.canvas.getBoundingClientRect();
        this.prevX = this.x;
        this.prevY = this.y;
        this.x = Math.max(0.0, Math.min(1.0, (e.clientX - rect.left) / rect.width));
        this.y = Math.max(0.0, Math.min(1.0, 1.0 - (e.clientY - rect.top) / rect.height));

        this.velX = (this.x - this.prevX) * 15.0;
        this.velY = (this.y - this.prevY) * 15.0;
      });

      window.addEventListener('pointerdown', (e) => {
        // Mouse keeps the old behaviour (press anywhere = wave).
        // Touch/pen only count when the press lands on the canvas, so
        // tapping a button or scrolling a sheet never fires a burst.
        const onCanvas = e.target === this.canvas || e.target.id === 'viewport';
        if (e.pointerType === 'mouse' || onCanvas) {
          this.isDown = true;
          this.clickWave = 1.0;
        }
      });

      window.addEventListener('pointerup', () => {
        this.isDown = false;
      });

      window.addEventListener('pointercancel', () => {
        this.isDown = false;
      });
    }

    update() {
      if (this.clickWave > 0.01) {
        this.clickWave *= 0.94;
      } else {
        this.clickWave = 0.0;
      }
      this.velX *= 0.88;
      this.velY *= 0.88;
    }
  }

  // --- Image Library & Procedural Fallback ---
  class ImageLibrary {
    constructor() {
      this.images = [];
      this.pools = { landscape: [], portrait: [], square: [] };
      this.onImagesUpdated = null;
      // Lazy loading: decoded images are cached by path, in-flight
      // loads are shared so the same file is never fetched twice, and
      // failed paths are remembered so the background queue skips them.
      this.cache = new Map();
      this.inflight = new Map();
      this.failed = new Set();
      this.bgStarted = false;
    }

    async init() {
      try {
        const res = await fetch('manifest.json');
        if (res.ok) {
          const manifest = await res.json();
          this.images = Array.isArray(manifest.images) ? manifest.images : [];
          for (const item of this.images) {
            if (item.orientation === 'landscape') this.pools.landscape.push(item);
            else if (item.orientation === 'portrait') this.pools.portrait.push(item);
            else this.pools.square.push(item);
          }
        }
      } catch (err) {
        console.warn('[Library] No manifest found, starting in dynamic drop mode.');
        this.images = [];
      }
      return true;
    }

    addRuntimeImage(url, filename, orientation = 'landscape') {
      const item = {
        filename: filename,
        path: url,
        orientation: orientation,
        ratio: orientation === 'portrait' ? 0.75 : 1.77,
        width: 1920,
        height: 1080
      };
      this.images.unshift(item);
      if (this.pools[orientation]) this.pools[orientation].unshift(item);
      else this.pools.landscape.unshift(item);
      if (this.onImagesUpdated) this.onImagesUpdated();
      return item;
    }

    getRandomItem(preferredOrientation = null) {
      if (!this.images.length) {
        return { filename: 'procedural-genesis', isProcedural: true };
      }
      const pool = (preferredOrientation && this.pools[preferredOrientation]?.length)
        ? this.pools[preferredOrientation]
        : this.images;
      // Prefer images that are already decoded, so swaps stay instant
      // while the background queue is still filling the cache. Once the
      // queue drains this is just the full pool again.
      const loaded = pool.filter((it) => this.cache.has(it.path));
      const source = loaded.length ? loaded : pool;
      return source[Math.floor(Math.random() * source.length)];
    }

    createProceduralFallback(label = '343·ETERNITY ENGINE // 343·E²') {
      const c = document.createElement('canvas');
      c.width = 1280;
      c.height = 720;
      const ctx = c.getContext('2d');

      const grad = ctx.createLinearGradient(0, 0, 1280, 720);
      grad.addColorStop(0, '#0a0017');
      grad.addColorStop(0.5, '#17002e');
      grad.addColorStop(1, '#001a1c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1280, 720);

      ctx.fillStyle = 'rgba(0, 255, 204, 0.15)';
      for (let y = 0; y < 720; y += 8) {
        if (Math.sin(y * 0.2) > 0.4) {
          ctx.fillRect(0, y, 1280, 4);
        }
      }

      ctx.fillStyle = 'rgba(255, 0, 128, 0.2)';
      for (let x = 0; x < 1280; x += 32) {
        if (Math.cos(x * 0.1) > 0.6) {
          ctx.fillRect(x, 0, 16, 720);
        }
      }

      ctx.fillStyle = '#00ffcc';
      ctx.font = 'bold 38px "Consolas", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, 640, 320);

      ctx.fillStyle = '#ffffff';
      ctx.font = '20px "Consolas", monospace';
      ctx.fillText('DROP ANY .JPG / .PNG / .WEBP IMAGES TO START DATAMOSHING', 640, 380);

      ctx.fillStyle = '#bb00ff';
      ctx.font = '14px "Consolas", monospace';
      ctx.fillText('or drop files directly into the images/ directory', 640, 420);

      const img = new Image();
      img.src = c.toDataURL();
      return new Promise((resolve) => {
        img.onload = () => resolve(img);
      });
    }

    loadImage(item) {
      if (!item || item.isProcedural) {
        return this.createProceduralFallback();
      }
      // Already decoded: hand back the cached image immediately.
      const cached = this.cache.get(item.path);
      if (cached) return Promise.resolve(cached);
      // Already loading (e.g. the background queue got here first):
      // share the in-flight load instead of fetching the file twice.
      const pending = this.inflight.get(item.path);
      if (pending) return pending;
      const p = new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          this.cache.set(item.path, img);
          this.inflight.delete(item.path);
          this.kickBackground();
          resolve(img);
        };
        img.onerror = () => {
          this.inflight.delete(item.path);
          this.failed.add(item.path);
          this.kickBackground();
          this.createProceduralFallback(item.filename).then(resolve);
        };
        img.src = item.path;
      });
      this.inflight.set(item.path, p);
      return p;
    }

    // Re-run the background pump after any load settles, on a fresh
    // tick so the main thread breathes. No-op until the queue starts.
    kickBackground() {
      if (this.bgPump) setTimeout(this.bgPump, 0);
    }

    // Background loader: after the opening stems are on screen, stream
    // the rest of the library in, a few at a time, so later swaps are
    // instant. Network-bound and concurrency-limited (3 in flight), so
    // it never blocks render or interaction; on-demand loads share the
    // same in-flight map and jump the queue freely. Never throws — a
    // failed item is remembered and skipped, the queue carries on.
    startBackgroundLoad() {
      if (this.bgStarted || !this.images.length) return;
      this.bgStarted = true;
      const CONCURRENCY = 3;
      const queue = this.images.filter(
        (it) => !this.cache.has(it.path) && !this.failed.has(it.path)
      );
      let next = 0;
      this.bgPump = () => {
        while (next < queue.length && this.inflight.size < CONCURRENCY) {
          const item = queue[next++];
          this.loadImage(item).catch(() => {});
        }
      };
      this.bgPump();
    }
  }

  // --- WebGL Renderer ---
  class DatamoshRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, alpha: false });
      if (!this.gl) throw new Error('WebGL not supported');

      this.atlasGenerator = new AsciiAtlasGenerator(this.gl);
      this.initShaders();
      this.initBuffers();
      this.initFramebuffers();

      this.stemTextures = [null, null, null];
      this.startTime = performance.now();
      this.glitchBurst = 0.0;

      // Darkening FX (see DARKENING_FX) are capped at intensity 0.6:
      // at full strength a single one dims the image hard (edges to
      // ~0.2 of original, ascii to ~0.6) and the beat path fires
      // faster than they decay. 0.6 keeps the flash visible while the
      // image stays readable; the retire rule caps how many stack.
      this.fx = {
        chroma: new FxEnvelope('chroma', { intensity: 0.85, decayTime: 2.5 }),
        scanlines: new FxEnvelope('scanlines', { intensity: 0.9, decayTime: 3.0 }),
        jpeg: new FxEnvelope('jpeg', { intensity: 0.8, decayTime: 4.0, params: { blockSize: 24.0 } }),
        dither: new FxEnvelope('dither', { intensity: 0.6, decayTime: 3.5, params: { levels: 4.0 } }),
        pixelsort: new FxEnvelope('pixelsort', { intensity: 0.85, decayTime: 4.5, params: { thresh: 0.55, dir: 0 } }),
        ascii: new FxEnvelope('ascii', {
          intensity: 0.6,
          decayTime: 5.0,
          params: { cellSize: 14.0, paletteIndex: 0, colorMode: 0, layout: 1, scatter: 0.5, toneFocus: 0, mode: 0, stochastic: 0 }
        }),
        vhs: new FxEnvelope('vhs', { intensity: 0.85, decayTime: 4.0 }),
        crt: new FxEnvelope('crt', { intensity: 0.6, decayTime: 5.0, params: { curvature: 1.0 } }),
        bitcrush: new FxEnvelope('bitcrush', { intensity: 0.6, decayTime: 3.0 }),
        slitscan: new FxEnvelope('slitscan', { intensity: 0.85, decayTime: 4.0, params: { speed: 1.2 } }),
        // gigglebitch ports (Dec 10, 2026): key names follow the
        // engine's no-underscore convention (pixelsort, scanlines).
        // gigglebitch snake_case in parens. Params carry the
        // gigglebitch defaults; the DSL can override any of them.
        blur: new FxEnvelope('blur', { intensity: 0.7, decayTime: 3.0, params: { radius: 8.0 } }),
        channelsmear: new FxEnvelope('channelsmear', { intensity: 0.75, decayTime: 3.0, params: { window: 40.0 } }),
        chromadrift: new FxEnvelope('chromadrift', { intensity: 0.8, decayTime: 3.0, params: { drift: 0.5 } }),
        edges: new FxEnvelope('edges', { intensity: 0.6, decayTime: 3.5, params: { threshold: 0.1 } }),
        ghostascii: new FxEnvelope('ghostascii', { intensity: 0.6, decayTime: 4.0, params: { cell: 10.0, dim: 0.35, opacity: 1.0 } }),
        grayscale: new FxEnvelope('grayscale', { intensity: 0.8, decayTime: 3.0 }),
        invert: new FxEnvelope('invert', { intensity: 0.8, decayTime: 2.5 }),
        lcd: new FxEnvelope('lcd', { intensity: 0.75, decayTime: 3.0, params: { offset: 0.02 } }),
        mirror: new FxEnvelope('mirror', { intensity: 0.8, decayTime: 3.0, params: { axis: 0 } }),
        moire: new FxEnvelope('moire', { intensity: 0.7, decayTime: 3.0, params: { freq: 0.55, amp: 0.25 } }),
        noise: new FxEnvelope('noise', { intensity: 0.7, decayTime: 2.5, params: { amount: 0.2 } }),
        pixelate: new FxEnvelope('pixelate', { intensity: 0.85, decayTime: 3.0, params: { size: 8.0 } }),
        rotate: new FxEnvelope('rotate', { intensity: 0.8, decayTime: 3.0, params: { turns: 1.0 } }),
        rowecho: new FxEnvelope('rowecho', { intensity: 0.75, decayTime: 3.0, params: { gap: 60.0 } }),
        scan: new FxEnvelope('scan', { intensity: 0.8, decayTime: 3.0, params: { band: 48.0, length: 120.0 } }),
        sinewarp: new FxEnvelope('sinewarp', { intensity: 0.75, decayTime: 3.0, params: { amp: 0.02, wave: 0.15 } }),
        blockdisplace: new FxEnvelope('blockdisplace', { intensity: 0.8, decayTime: 3.0, params: { blocks: 8.0 } }),
        bitplane: new FxEnvelope('bitplane', { intensity: 0.6, decayTime: 2.5, params: { plane: 4.0 } })
      };

      this.applyAsciiPalette();
    }

    updateAsciiAtlas(paletteChars) {
      this.atlasGenerator.generate(paletteChars);
    }

    // one place that resolves palette + mode into the atlas. density
    // mode reorders the glyph set by measured ink before the atlas
    // is built; every other mode uses the written order. all call
    // sites (scene change, DSL, UI, init) go through here so the
    // atlas can never disagree with the mode.
    applyAsciiPalette() {
      const params = this.fx.ascii.params;
      const pal = ASCII_PALETTES[params.paletteIndex || 0] || ASCII_PALETTES[0];
      let chars = pal.chars;
      if ((params.mode || 0) === 1) chars = this.atlasGenerator.densityOrder(chars);
      this.updateAsciiAtlas(chars);
    }

    initShaders() {
      const gl = this.gl;
      const vs = gl.createShader(gl.VERTEX_SHADER);
      gl.shaderSource(vs, VS_SOURCE);
      gl.compileShader(vs);
      if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(vs));

      const fs = gl.createShader(gl.FRAGMENT_SHADER);
      gl.shaderSource(fs, FS_SOURCE);
      gl.compileShader(fs);
      if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(fs));

      this.program = gl.createProgram();
      gl.attachShader(this.program, vs);
      gl.attachShader(this.program, fs);
      gl.linkProgram(this.program);
      if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(this.program));

      gl.useProgram(this.program);

      this.uLocations = {
        stem1: gl.getUniformLocation(this.program, 'uStem1'),
        stem2: gl.getUniformLocation(this.program, 'uStem2'),
        stem3: gl.getUniformLocation(this.program, 'uStem3'),
        feedback: gl.getUniformLocation(this.program, 'uFeedback'),
        asciiAtlas: gl.getUniformLocation(this.program, 'uAsciiAtlas'),
        vol1: gl.getUniformLocation(this.program, 'uVol1'),
        vol2: gl.getUniformLocation(this.program, 'uVol2'),
        vol3: gl.getUniformLocation(this.program, 'uVol3'),
        fadeStyle: gl.getUniformLocation(this.program, 'uFadeStyle'),
        fadePhase: gl.getUniformLocation(this.program, 'uFadePhase'),
        moshAmount: gl.getUniformLocation(this.program, 'uMoshAmount'),
        glitchBurst: gl.getUniformLocation(this.program, 'uGlitchBurst'),
        time: gl.getUniformLocation(this.program, 'uTime'),
        resolution: gl.getUniformLocation(this.program, 'uResolution'),
        audioBass: gl.getUniformLocation(this.program, 'uAudioBass'),
        audioMid: gl.getUniformLocation(this.program, 'uAudioMid'),
        audioTreble: gl.getUniformLocation(this.program, 'uAudioTreble'),
        beatPulse: gl.getUniformLocation(this.program, 'uBeatPulse'),
        mousePos: gl.getUniformLocation(this.program, 'uMousePos'),
        mouseVel: gl.getUniformLocation(this.program, 'uMouseVel'),
        mouseMode: gl.getUniformLocation(this.program, 'uMouseMode'),
        mouseClickWave: gl.getUniformLocation(this.program, 'uMouseClickWave'),
        mouseStrength: gl.getUniformLocation(this.program, 'uMouseStrength'),
        mouseRadius: gl.getUniformLocation(this.program, 'uMouseRadius'),
        mouseMirror: gl.getUniformLocation(this.program, 'uMouseMirror'),
        fxChroma: gl.getUniformLocation(this.program, 'uFxChroma'),
        fxScanlines: gl.getUniformLocation(this.program, 'uFxScanlines'),
        fxJpeg: gl.getUniformLocation(this.program, 'uFxJpeg'),
        fxDither: gl.getUniformLocation(this.program, 'uFxDither'),
        fxPixelSort: gl.getUniformLocation(this.program, 'uFxPixelSort'),
        fxAscii: gl.getUniformLocation(this.program, 'uFxAscii'),
        fxVhs: gl.getUniformLocation(this.program, 'uFxVhs'),
        fxCrt: gl.getUniformLocation(this.program, 'uFxCrt'),
        fxBitcrush: gl.getUniformLocation(this.program, 'uFxBitcrush'),
        fxSlitscan: gl.getUniformLocation(this.program, 'uFxSlitscan'),
        fxBlur: gl.getUniformLocation(this.program, 'uFxBlur'),
        fxChannelSmear: gl.getUniformLocation(this.program, 'uFxChannelSmear'),
        fxChromaDrift: gl.getUniformLocation(this.program, 'uFxChromaDrift'),
        fxEdges: gl.getUniformLocation(this.program, 'uFxEdges'),
        fxGhostAscii: gl.getUniformLocation(this.program, 'uFxGhostAscii'),
        fxGrayscale: gl.getUniformLocation(this.program, 'uFxGrayscale'),
        fxInvert: gl.getUniformLocation(this.program, 'uFxInvert'),
        fxLcd: gl.getUniformLocation(this.program, 'uFxLcd'),
        fxMirror: gl.getUniformLocation(this.program, 'uFxMirror'),
        fxMoire: gl.getUniformLocation(this.program, 'uFxMoire'),
        fxNoise: gl.getUniformLocation(this.program, 'uFxNoise'),
        fxPixelate: gl.getUniformLocation(this.program, 'uFxPixelate'),
        fxRotate: gl.getUniformLocation(this.program, 'uFxRotate'),
        fxRowEcho: gl.getUniformLocation(this.program, 'uFxRowEcho'),
        fxScan: gl.getUniformLocation(this.program, 'uFxScan'),
        fxSineWarp: gl.getUniformLocation(this.program, 'uFxSineWarp'),
        fxBlockDisplace: gl.getUniformLocation(this.program, 'uFxBlockDisplace'),
        fxBitplane: gl.getUniformLocation(this.program, 'uFxBitplane'),
        blurRadius: gl.getUniformLocation(this.program, 'uBlurRadius'),
        smearWindow: gl.getUniformLocation(this.program, 'uSmearWindow'),
        driftAmount: gl.getUniformLocation(this.program, 'uDriftAmount'),
        edgeThresh: gl.getUniformLocation(this.program, 'uEdgeThresh'),
        ghostCellSize: gl.getUniformLocation(this.program, 'uGhostCellSize'),
        ghostDim: gl.getUniformLocation(this.program, 'uGhostDim'),
        ghostOpacity: gl.getUniformLocation(this.program, 'uGhostOpacity'),
        lcdOffset: gl.getUniformLocation(this.program, 'uLcdOffset'),
        mirrorAxis: gl.getUniformLocation(this.program, 'uMirrorAxis'),
        moireFreq: gl.getUniformLocation(this.program, 'uMoireFreq'),
        moireAmp: gl.getUniformLocation(this.program, 'uMoireAmp'),
        noiseAmount: gl.getUniformLocation(this.program, 'uNoiseAmount'),
        pixelSize: gl.getUniformLocation(this.program, 'uPixelSize'),
        rotateTurns: gl.getUniformLocation(this.program, 'uRotateTurns'),
        echoGap: gl.getUniformLocation(this.program, 'uEchoGap'),
        scanBand: gl.getUniformLocation(this.program, 'uScanBand'),
        scanLength: gl.getUniformLocation(this.program, 'uScanLength'),
        sineAmp: gl.getUniformLocation(this.program, 'uSineAmp'),
        sineWave: gl.getUniformLocation(this.program, 'uSineWave'),
        blockGrid: gl.getUniformLocation(this.program, 'uBlockGrid'),
        bitplane: gl.getUniformLocation(this.program, 'uBitplane'),
        asciiCellSize: gl.getUniformLocation(this.program, 'uAsciiCellSize'),
        asciiCharCount: gl.getUniformLocation(this.program, 'uAsciiCharCount'),
        asciiColorMode: gl.getUniformLocation(this.program, 'uAsciiColorMode'),
        asciiLayout: gl.getUniformLocation(this.program, 'uAsciiLayout'),
        asciiScatter: gl.getUniformLocation(this.program, 'uAsciiScatter'),
        asciiToneFocus: gl.getUniformLocation(this.program, 'uAsciiToneFocus'),
        asciiMode: gl.getUniformLocation(this.program, 'uAsciiMode'),
        asciiStochastic: gl.getUniformLocation(this.program, 'uAsciiStochastic'),
        pixelSortThresh: gl.getUniformLocation(this.program, 'uPixelSortThresh'),
        pixelSortDir: gl.getUniformLocation(this.program, 'uPixelSortDir'),
        jpegBlockSize: gl.getUniformLocation(this.program, 'uJpegBlockSize'),
        crtCurvature: gl.getUniformLocation(this.program, 'uCrtCurvature'),
        ditherLevels: gl.getUniformLocation(this.program, 'uDitherLevels'),
        slitScanSpeed: gl.getUniformLocation(this.program, 'uSlitScanSpeed')
      };

      gl.uniform1i(this.uLocations.stem1, 0);
      gl.uniform1i(this.uLocations.stem2, 1);
      gl.uniform1i(this.uLocations.stem3, 2);
      gl.uniform1i(this.uLocations.feedback, 3);
      gl.uniform1i(this.uLocations.asciiAtlas, 4);
    }

    initBuffers() {
      const gl = this.gl;
      const quadVertices = new Float32Array([
        -1.0, -1.0,  1.0, -1.0, -1.0,  1.0,
        -1.0,  1.0,  1.0, -1.0,  1.0,  1.0
      ]);

      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, quadVertices, gl.STATIC_DRAW);

      const aPosition = gl.getAttribLocation(this.program, 'aPosition');
      gl.enableVertexAttribArray(aPosition);
      gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);
    }

    initFramebuffers() {
      this.fboWidth = window.innerWidth;
      this.fboHeight = window.innerHeight;
      this.fbos = [this.createFBO(), this.createFBO()];
      this.currentFboIdx = 0;
    }

    createFBO() {
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.fboWidth, this.fboHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);

      return { fbo, texture: tex };
    }

    resize(width, height) {
      if (this.canvas.width !== width || this.canvas.height !== height) {
        this.canvas.width = width;
        this.canvas.height = height;
        this.fboWidth = width;
        this.fboHeight = height;
        this.gl.viewport(0, 0, width, height);
        this.fbos = [this.createFBO(), this.createFBO()];
      }
    }

    createTextureFromImage(img) {
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return tex;
    }

    setStemTexture(index, img) {
      if (!img) return;
      const gl = this.gl;
      if (this.stemTextures[index]) {
        gl.deleteTexture(this.stemTextures[index]);
      }
      this.stemTextures[index] = this.createTextureFromImage(img);
    }

    triggerGlitchBurst() {
      this.glitchBurst = 1.0;
    }

    triggerFx(fxName) {
      if (this.fx[fxName]) {
        this.fx[fxName].trigger();
      }
    }

    clearAllFx() {
      for (const k in this.fx) {
        this.fx[k].latch = false;
        this.fx[k].currentValue = 0.0;
      }
    }

    render(state, audio, mouse, dt) {
      const gl = this.gl;

      // Ensure canvas and FBO internal resolution match the true screen size at 1:1 pixel sharpness
      const dpr = window.devicePixelRatio || 1;
      const targetW = Math.max(1, Math.floor(window.innerWidth * dpr));
      const targetH = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.resize(targetW, targetH);
      }

      const elapsed = (performance.now() - this.startTime) * 0.001;

      if (this.glitchBurst > 0.005) this.glitchBurst *= 0.92; else this.glitchBurst = 0.0;

      const fxVals = {};
      for (const k in this.fx) {
        fxVals[k] = this.fx[k].update(dt);
      }

      gl.useProgram(this.program);

      for (let i = 0; i < 3; i++) {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, this.stemTextures[i] || null);
      }

      const readBuffer = this.fbos[this.currentFboIdx];
      const writeBuffer = this.fbos[1 - this.currentFboIdx];
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, readBuffer.texture);

      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, this.atlasGenerator.texture);

      gl.uniform1f(this.uLocations.vol1, state.vols[0]);
      gl.uniform1f(this.uLocations.vol2, state.vols[1]);
      gl.uniform1f(this.uLocations.vol3, state.vols[2]);
      gl.uniform1i(this.uLocations.fadeStyle, state.fadeStyle);
      gl.uniform1f(this.uLocations.fadePhase, state.fadePhase);
      gl.uniform1f(this.uLocations.moshAmount, state.moshAmount);
      gl.uniform1f(this.uLocations.glitchBurst, this.glitchBurst);
      gl.uniform1f(this.uLocations.time, elapsed * state.speed);
      gl.uniform2f(this.uLocations.resolution, this.canvas.width, this.canvas.height);

      gl.uniform1f(this.uLocations.audioBass, state.effBass !== undefined ? state.effBass : audio.bass);
      gl.uniform1f(this.uLocations.audioMid, state.effMid !== undefined ? state.effMid : audio.mid);
      gl.uniform1f(this.uLocations.audioTreble, state.effTreble !== undefined ? state.effTreble : audio.treble);
      gl.uniform1f(this.uLocations.beatPulse, state.beatPulse || 0);

      gl.uniform2f(this.uLocations.mousePos, mouse.x, mouse.y);
      gl.uniform2f(this.uLocations.mouseVel, mouse.velX, mouse.velY);
      gl.uniform1i(this.uLocations.mouseMode, mouse.mode);
      gl.uniform1f(this.uLocations.mouseClickWave, mouse.clickWave);
      gl.uniform1f(this.uLocations.mouseStrength, mouse.strength);
      gl.uniform1f(this.uLocations.mouseRadius, mouse.radius);
      gl.uniform1i(this.uLocations.mouseMirror, mouse.mirrorMode || 0);

      gl.uniform1f(this.uLocations.fxChroma, fxVals.chroma);
      gl.uniform1f(this.uLocations.fxScanlines, fxVals.scanlines);
      gl.uniform1f(this.uLocations.fxJpeg, fxVals.jpeg);
      gl.uniform1f(this.uLocations.fxDither, fxVals.dither);
      gl.uniform1f(this.uLocations.fxPixelSort, fxVals.pixelsort);
      gl.uniform1f(this.uLocations.fxAscii, fxVals.ascii);
      gl.uniform1f(this.uLocations.fxVhs, fxVals.vhs);
      gl.uniform1f(this.uLocations.fxCrt, fxVals.crt);
      gl.uniform1f(this.uLocations.fxBitcrush, fxVals.bitcrush);
      gl.uniform1f(this.uLocations.fxSlitscan, fxVals.slitscan);
      gl.uniform1f(this.uLocations.fxBlur, fxVals.blur);
      gl.uniform1f(this.uLocations.fxChannelSmear, fxVals.channelsmear);
      gl.uniform1f(this.uLocations.fxChromaDrift, fxVals.chromadrift);
      gl.uniform1f(this.uLocations.fxEdges, fxVals.edges);
      gl.uniform1f(this.uLocations.fxGhostAscii, fxVals.ghostascii);
      gl.uniform1f(this.uLocations.fxGrayscale, fxVals.grayscale);
      gl.uniform1f(this.uLocations.fxInvert, fxVals.invert);
      gl.uniform1f(this.uLocations.fxLcd, fxVals.lcd);
      gl.uniform1f(this.uLocations.fxMirror, fxVals.mirror);
      gl.uniform1f(this.uLocations.fxMoire, fxVals.moire);
      gl.uniform1f(this.uLocations.fxNoise, fxVals.noise);
      gl.uniform1f(this.uLocations.fxPixelate, fxVals.pixelate);
      gl.uniform1f(this.uLocations.fxRotate, fxVals.rotate);
      gl.uniform1f(this.uLocations.fxRowEcho, fxVals.rowecho);
      gl.uniform1f(this.uLocations.fxScan, fxVals.scan);
      gl.uniform1f(this.uLocations.fxSineWarp, fxVals.sinewarp);
      gl.uniform1f(this.uLocations.fxBlockDisplace, fxVals.blockdisplace);
      gl.uniform1f(this.uLocations.fxBitplane, fxVals.bitplane);

      const blurParams = this.fx.blur.params;
      gl.uniform1f(this.uLocations.blurRadius, blurParams.radius !== undefined ? blurParams.radius : 8.0);
      const smearParams = this.fx.channelsmear.params;
      gl.uniform1f(this.uLocations.smearWindow, smearParams.window !== undefined ? smearParams.window : 40.0);
      const driftParams = this.fx.chromadrift.params;
      gl.uniform1f(this.uLocations.driftAmount, driftParams.drift !== undefined ? driftParams.drift : 0.5);
      const edgeParams = this.fx.edges.params;
      gl.uniform1f(this.uLocations.edgeThresh, edgeParams.threshold !== undefined ? edgeParams.threshold : 0.1);
      const ghostParams = this.fx.ghostascii.params;
      gl.uniform1f(this.uLocations.ghostCellSize, ghostParams.cell !== undefined ? ghostParams.cell : 10.0);
      gl.uniform1f(this.uLocations.ghostDim, ghostParams.dim !== undefined ? ghostParams.dim : 0.35);
      gl.uniform1f(this.uLocations.ghostOpacity, ghostParams.opacity !== undefined ? ghostParams.opacity : 1.0);
      const lcdParams = this.fx.lcd.params;
      gl.uniform1f(this.uLocations.lcdOffset, lcdParams.offset !== undefined ? lcdParams.offset : 0.02);
      const mirrorParams = this.fx.mirror.params;
      gl.uniform1f(this.uLocations.mirrorAxis, mirrorParams.axis !== undefined ? mirrorParams.axis : 0);
      const moireParams = this.fx.moire.params;
      gl.uniform1f(this.uLocations.moireFreq, moireParams.freq !== undefined ? moireParams.freq : 0.55);
      gl.uniform1f(this.uLocations.moireAmp, moireParams.amp !== undefined ? moireParams.amp : 0.25);
      const noiseParams = this.fx.noise.params;
      gl.uniform1f(this.uLocations.noiseAmount, noiseParams.amount !== undefined ? noiseParams.amount : 0.2);
      const pixelateParams = this.fx.pixelate.params;
      gl.uniform1f(this.uLocations.pixelSize, pixelateParams.size !== undefined ? pixelateParams.size : 8.0);
      const rotateParams = this.fx.rotate.params;
      gl.uniform1f(this.uLocations.rotateTurns, rotateParams.turns !== undefined ? rotateParams.turns : 1.0);
      const echoParams = this.fx.rowecho.params;
      gl.uniform1f(this.uLocations.echoGap, echoParams.gap !== undefined ? echoParams.gap : 60.0);
      const scanParams = this.fx.scan.params;
      gl.uniform1f(this.uLocations.scanBand, scanParams.band !== undefined ? scanParams.band : 48.0);
      gl.uniform1f(this.uLocations.scanLength, scanParams.length !== undefined ? scanParams.length : 120.0);
      const sineParams = this.fx.sinewarp.params;
      gl.uniform1f(this.uLocations.sineAmp, sineParams.amp !== undefined ? sineParams.amp : 0.02);
      gl.uniform1f(this.uLocations.sineWave, sineParams.wave !== undefined ? sineParams.wave : 0.15);
      const blockParams = this.fx.blockdisplace.params;
      gl.uniform1f(this.uLocations.blockGrid, blockParams.blocks !== undefined ? blockParams.blocks : 8.0);
      const bitplaneParams = this.fx.bitplane.params;
      gl.uniform1f(this.uLocations.bitplane, bitplaneParams.plane !== undefined ? bitplaneParams.plane : 4.0);

      const asciiParams = this.fx.ascii.params;
      gl.uniform1f(this.uLocations.asciiCellSize, asciiParams.cellSize || 14.0);
      gl.uniform1f(this.uLocations.asciiCharCount, this.atlasGenerator.charCount);
      gl.uniform1i(this.uLocations.asciiColorMode, asciiParams.colorMode || 0);
      gl.uniform1i(this.uLocations.asciiLayout, asciiParams.layout !== undefined ? asciiParams.layout : 1);
      gl.uniform1f(this.uLocations.asciiScatter, asciiParams.scatter !== undefined ? asciiParams.scatter : 0.5);
      gl.uniform1i(this.uLocations.asciiToneFocus, asciiParams.toneFocus || 0);
      gl.uniform1i(this.uLocations.asciiMode, asciiParams.mode || 0);
      gl.uniform1i(this.uLocations.asciiStochastic, asciiParams.stochastic ? 1 : 0);

      const sortParams = this.fx.pixelsort.params;
      gl.uniform1f(this.uLocations.pixelSortThresh, sortParams.thresh !== undefined ? sortParams.thresh : 0.55);
      gl.uniform1i(this.uLocations.pixelSortDir, sortParams.dir || 0);

      const jpegParams = this.fx.jpeg.params;
      gl.uniform1f(this.uLocations.jpegBlockSize, jpegParams.blockSize || 24.0);

      const crtParams = this.fx.crt.params;
      gl.uniform1f(this.uLocations.crtCurvature, crtParams.curvature || 1.0);

      const ditherParams = this.fx.dither.params;
      gl.uniform1f(this.uLocations.ditherLevels, ditherParams.levels || 4.0);

      const slitParams = this.fx.slitscan.params;
      gl.uniform1f(this.uLocations.slitScanSpeed, slitParams.speed || 1.2);

      gl.bindFramebuffer(gl.FRAMEBUFFER, writeBuffer.fbo);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      this.currentFboIdx = 1 - this.currentFboIdx;
    }
  }

  // --- Audio Reactivity Modes ---
  // A mode is DATA, not a branch: a named mapping from the raw 3-band
  // audio (bass/mid/treble, 0..1) onto what the visuals do. Adding a mode
  // is adding one entry here — nothing else in the engine needs to change.
  // Custom modes use the same shape: post `set { reactivityDef: {...} }`
  // and the engine registers it at runtime under the given id, then it
  // can be selected like any built-in.
  //   bass/mid/treble: weight (0..1.5) on that band's raw value.
  //   smooth: one-pole smoothing on the effective bands (0 = instant,
  //     0.85 = heavily lagged, barely-there).
  //   beatFx: whether a detected beat fires a random FX + glitch burst.
  //   beatZoom: strength of the outward radial pulse on each beat.
  //   genDamp: how much the mode tames the generative layer (0 = full
  //     chaos, 0.7 = eased mosh + slower scene changes). Calm damps;
  //     off does not — generative-only is its definition.
  const REACTIVITY_MODES = {
    pulse:    { label: 'Pulse',    bass: 1.0,  mid: 0.6,  treble: 0.6,  smooth: 0.0,  beatFx: true,  beatZoom: 0.0, genDamp: 0.0 },
    spectrum: { label: 'Spectrum', bass: 1.0,  mid: 1.0,  treble: 1.0,  smooth: 0.0,  beatFx: true,  beatZoom: 0.0, genDamp: 0.0 },
    beat:     { label: 'Beat',     bass: 0.5,  mid: 0.4,  treble: 0.4,  smooth: 0.0,  beatFx: true,  beatZoom: 1.0, genDamp: 0.0 },
    calm:     { label: 'Calm',     bass: 0.35, mid: 0.3,  treble: 0.3,  smooth: 0.85, beatFx: false, beatZoom: 0.0, genDamp: 0.7 },
    off:      { label: 'Off',      bass: 0.0,  mid: 0.0,  treble: 0.0,  smooth: 0.0,  beatFx: false, beatZoom: 0.0, genDamp: 0.0 },
  };
  // Runtime-registered custom modes (via postMessage `set {reactivityDef}`).
  // They shadow the built-ins by id.
  const CUSTOM_REACTIVITY_MODES = {};
  function resolveReactivityMode(id) {
    if (typeof id !== 'string') return null;
    const key = id.trim().toLowerCase();
    return CUSTOM_REACTIVITY_MODES[key] || REACTIVITY_MODES[key] || null;
  }

  // FX that multiply the image down (ascii crushes the base to 0.18
  // under the glyphs, ghostascii dims it to 0.35, edges mixes toward
  // an edge map that is ~0 almost everywhere, bitplane binarises to
  // 0/1, crt vignettes the corners away, bitcrush/dither quantise
  // down). Their envelopes last 2.5-5s while beats arrive ~every 0.5s,
  // so several stack and the image stays dark for a fifth of a song
  // or more — measured in a simulation of the real envelope code, not
  // guessed (see test-343-darken-fix.js: median brightness 0.71 at
  // 120bpm, below half brightness 22% of the time, near-black 7%).
  // Two rules keep the image visible: these intensities are capped at
  // 0.6 in the FX table below, and the beat path retires the
  // most-decayed active darkener before firing a new one, so at most
  // one beat-fired darkener is ever active. Manual / DSL / latched
  // triggers bypass the retire rule — that is the user asking for it.
  const DARKENING_FX = ['ascii', 'ghostascii', 'edges', 'bitplane', 'crt', 'bitcrush', 'dither'];

  // --- Multi-Track Director ---
  class InfinityDirector {
    constructor(library, renderer, audio, mouse) {
      this.library = library;
      this.renderer = renderer;
      this.audio = audio;
      this.mouse = mouse;

      this.stems = [
        { current: null, vol: 1.0, solo: false, mute: false },
        { current: null, vol: 0.75, solo: false, mute: false },
        { current: null, vol: 0.5, solo: false, mute: false }
      ];

      this.fadeStyle = 0;
      this.fadePhase = 0.0;
      this.moshAmount = 0.20;
      this.speed = 1.0;
      this.isAutonomous = true;
      this.autoFxOnBeat = true;

      this.reactivity = 'pulse'; // reactivity mode id (see REACTIVITY_MODES)
      this.beatPulse = 0.0;      // 1.0 on a detected beat, decays to 0
      this.silenceDamp = 0.0;    // eases toward 0.7 when no audio frames
                                 // arrive for >1.5s (paused / ended) — the
                                 // generative layer settles instead of
                                 // staying at full chaos
      this.effBass = 0.0;        // mode-weighted, smoothed bands — what the
      this.effMid = 0.0;         // renderer actually sees (raw bands stay
      this.effTreble = 0.0;      // on the audio object for meters/beat-detect)

      this.transitionTimer = 0;
      this.transitionDuration = 9.0;
      this.lastTick = performance.now();

      this.fxKeys = [
        'chroma', 'scanlines', 'jpeg', 'dither', 'pixelsort',
        'ascii', 'vhs', 'crt', 'bitcrush', 'slitscan',
        // gigglebitch ports. rotate is NOT in the beat pool: a random
        // quarter-turn flash every few beats is disorienting — it stays
        // settable via ?fx= / set {fx} / DSL, just never auto-fired.
        'blur', 'channelsmear', 'chromadrift', 'edges', 'ghostascii',
        'grayscale', 'invert', 'lcd', 'mirror', 'moire', 'noise',
        'pixelate', 'rowecho', 'scan', 'sinewarp', 'blockdisplace',
        'bitplane'
      ];

      this.recorder = null;
      this.lfo = null;
    }

    // Select a reactivity mode by id (built-in or runtime-registered).
    // Unknown ids are ignored, so a stale player setting can never break
    // the embed. Returns the mode actually applied.
    setReactivity(id) {
      const mode = resolveReactivityMode(id);
      if (!mode) return this.reactivity;
      this.reactivity = id.trim().toLowerCase();
      // Snap the smoothed bands to the new mode's current target so the
      // switch doesn't smear the old mode's lag across the change.
      this.effBass = this.audio.bass * mode.bass;
      this.effMid = this.audio.mid * mode.mid;
      this.effTreble = this.audio.treble * mode.treble;
      return this.reactivity;
    }

    async init() {
      // The three opening stems load concurrently — first render waits
      // for the slowest of the three, not the sum of all three.
      await Promise.all([
        this.swapStem(0, 'landscape'),
        this.swapStem(1, 'square'),
        this.swapStem(2, 'portrait'),
      ]);
      // The rest of the library streams in behind first render.
      this.library.startBackgroundLoad();
    }

    async swapStem(stemIdx, preferredOrientation = null, specificItem = null) {
      const item = specificItem || this.library.getRandomItem(preferredOrientation);
      if (!item) return;

      const img = await this.library.loadImage(item);
      if (!img) return;

      this.stems[stemIdx].current = item;
      this.renderer.setStemTexture(stemIdx, img);
      this.renderer.triggerGlitchBurst();
      this.updateUIStem(stemIdx, item);

      if (this.recorder) {
        this.recorder.logEvent(`stem${stemIdx + 1}`, `swap="${item.orientation}:${item.filename}"`);
      }
    }

    updateUIStem(idx, item) {
      const thumb = document.getElementById(`stem-${idx + 1}-thumb`);
      const info = document.getElementById(`stem-${idx + 1}-info`);
      if (thumb && item) thumb.src = item.path;
      if (info && item) {
        info.innerHTML = `
          <strong>${item.orientation.toUpperCase()}</strong> (${item.width}x${item.height})<br>
          ${item.filename}
        `;
      }
    }

    getEffectiveVolumes() {
      const anySolo = this.stems.some(s => s.solo);
      return this.stems.map(s => {
        if (s.mute) return 0.0;
        if (anySolo) return s.solo ? s.vol : 0.0;
        return s.vol;
      });
    }

    // Retire the most-decayed active darkening envelope before a new
    // darkener fires on a beat (see DARKENING_FX). The one about to
    // fire is exempt, latched envelopes are never retired — a latch
    // is the user asking for that effect to stay — and anything
    // already decayed below 0.05 is gone on its own. Zeroing the
    // envelope (not the latch) lets it re-fire normally later.
    retireDarkFx(exceptName) {
      let worst = null;
      for (const name of DARKENING_FX) {
        if (name === exceptName) continue;
        const env = this.renderer.fx[name];
        if (env && !env.latch && env.currentValue > 0.05) {
          if (!worst || env.currentValue < this.renderer.fx[worst].currentValue) worst = name;
        }
      }
      if (worst) this.renderer.fx[worst].currentValue = 0.0;
    }

    tick() {
      const now = performance.now();
      const dt = (now - this.lastTick) * 0.001;
      this.lastTick = now;

      const audioStatus = this.audio.update();
      this.mouse.update();

      // Reactivity mode: the raw bands become the mode-weighted, smoothed
      // effective bands. This is the ONLY place a mode changes what the
      // visuals see — the shader, the FX triggers and the renderer all
      // read the effective values below.
      const mode = resolveReactivityMode(this.reactivity) || REACTIVITY_MODES.pulse;
      const k = 1 - mode.smooth;
      this.effBass = this.effBass + (this.audio.bass * mode.bass - this.effBass) * k;
      this.effMid = this.effMid + (this.audio.mid * mode.mid - this.effMid) * k;
      this.effTreble = this.effTreble + (this.audio.treble * mode.treble - this.effTreble) * k;

      // Beat pulse: charge on any detected beat, decay linearly (~0.4s).
      // The mode scales it — beat mode swells outward, every other mode
      // sends 0 and never pulses.
      if (audioStatus.isBeat) this.beatPulse = 1.0;
      if (this.beatPulse > 0) this.beatPulse = Math.max(0, this.beatPulse - dt * 2.5);

      // Generative damp: calm mode tames the generative layer, and so
      // does silence — when no audio frames have arrived for >1.5s
      // (paused, track ended, tab hidden) the scene eases down instead
      // of staying at full chaos. The damp ramps smoothly (~0.5s) so
      // the settle is visible rather than a snap. Off stays undamped:
      // generative-only is its definition. Same 1.5s condition as the
      // audio decay in AudioEngine.update().
      const silent = this.audio.mode === 'external' &&
        (!this.audio.externalArray || now - this.audio.externalLastFeed > 1500);
      const targetDamp = silent ? 0.7 : 0;
      this.silenceDamp += (targetDamp - this.silenceDamp) * Math.min(1, dt * 2);
      const damp = Math.max(mode.genDamp || 0, this.silenceDamp);

      if (audioStatus.isBeat && this.autoFxOnBeat && mode.beatFx) {
        const randomFx = this.fxKeys[Math.floor(Math.random() * this.fxKeys.length)];
        if (DARKENING_FX.includes(randomFx)) this.retireDarkFx(randomFx);
        this.renderer.triggerFx(randomFx);

        // strong beat: layer a second, different effect on top. the
        // renderer applies every active envelope, so the two stack
        // instead of replacing each other — during a busy section
        // several fx overlap at different decay stages. darkening
        // ones are the exception: the retire above keeps at most one
        // beat-fired darkener active, or the image stays dark.
        if (this.audio.bass > 0.5 && this.fxKeys.length > 1) {
          let secondFx = randomFx;
          while (secondFx === randomFx) {
            secondFx = this.fxKeys[Math.floor(Math.random() * this.fxKeys.length)];
          }
          if (DARKENING_FX.includes(secondFx)) this.retireDarkFx(secondFx);
          this.renderer.triggerFx(secondFx);
        }

        const btn = document.querySelector(`.btn-fx-tile[data-fx="${randomFx}"]`);
        if (btn) {
          btn.classList.add('active');
          setTimeout(() => btn.classList.remove('active'), 250);
        }

        // 0.5, not 0.8: bass is capped by the gain (0.6 default), so
        // 0.8 could never fire at default sensitivity.
        if (this.audio.bass > 0.5) {
          this.renderer.triggerGlitchBurst();
        }
      }

      const barBass = document.getElementById('meter-bass');
      const barMid = document.getElementById('meter-mid');
      const barTreble = document.getElementById('meter-treble');
      if (barBass) barBass.style.height = `${Math.max(8, this.audio.bass * 100)}%`;
      if (barMid) barMid.style.height = `${Math.max(8, this.audio.mid * 100)}%`;
      if (barTreble) barTreble.style.height = `${Math.max(8, this.audio.treble * 100)}%`;

      for (const k of this.fxKeys) {
        const btn = document.querySelector(`.btn-fx-tile[data-fx="${k}"]`);
        const env = this.renderer.fx[k];
        if (btn && env) {
          if (env.latch) {
            btn.classList.add('latched');
            btn.classList.remove('active');
          } else if (env.currentValue > 0.05) {
            btn.classList.add('active');
            btn.classList.remove('latched');
          } else {
            btn.classList.remove('active');
            btn.classList.remove('latched');
          }
        }
      }

      this.fadePhase = (Math.sin(now * 0.0008 * this.speed) + 1.0) * 0.5;

      if (this.isAutonomous) {
        // The damp slows scene changes along with the rest of the
        // generative layer — at full damp, a 9s cycle becomes ~14s.
        this.transitionTimer += dt * this.speed * (1 - damp * 0.5);
        if (this.transitionTimer >= this.transitionDuration) {
          this.transitionTimer = 0;
          const targetStem = Math.floor(Math.random() * 3);
          const orientationPref = targetStem === 0 ? 'landscape' : (targetStem === 1 ? 'square' : 'portrait');
          this.swapStem(targetStem, orientationPref);

          const select = document.getElementById('select-fade-style');
          if (select && select.value === '4') {
            this.fadeStyle = Math.floor(Math.random() * 4);
          }
        }
      }

      let effectiveMosh = this.moshAmount;
      let effectiveFadePhase = this.fadePhase;

      if (this.lfo && this.lfo.enabled) {
        this.lfo.update(dt);
        const depth = this.lfo.depth;
        const target = this.lfo.target;

        if (target === 'all' || target === 'mosh') {
          const wander = this.lfo.getWander(0.04);
          effectiveMosh = Math.max(0.05, Math.min(0.95, this.moshAmount + wander * 0.2 * depth));
        }

        if (target === 'all' || target === 'stems') {
          const s1 = this.lfo.getSine(0.06);
          effectiveFadePhase = Math.max(0.0, Math.min(1.0, this.fadePhase + s1 * 0.25 * depth));
        }

        if (target === 'all' || target === 'glitch') {
          const sh = this.lfo.getSampleHold();
          if (Math.abs(sh) > 0.85 && depth > 0.25) {
            const chroma = this.renderer.fx.chroma;
            if (!chroma.latch && chroma.currentValue < 0.1) {
              chroma.currentValue = Math.abs(sh) * 0.3 * depth;
            }
          }
        }
      }

      // The damp eases the feedback smear down with the rest of the
      // scene — at damp 0.7 the mosh is cut to under half, with a 0.05
      // floor so the image never goes fully dead.
      effectiveMosh = Math.max(0.05, effectiveMosh * (1 - damp * 0.75));

      const renderState = {
        vols: this.getEffectiveVolumes(),
        fadeStyle: this.fadeStyle,
        fadePhase: effectiveFadePhase,
        moshAmount: effectiveMosh,
        speed: this.speed,
        effBass: this.effBass,
        effMid: this.effMid,
        effTreble: this.effTreble,
        beatPulse: this.beatPulse * mode.beatZoom,
      };

      this.renderer.render(renderState, this.audio, this.mouse, dt);
    }
  }

  // --- Line Numbers Helper ---
  function updateLineNumbers() {
    const editor = document.getElementById('dsl-script-editor');
    const lineNums = document.getElementById('editor-line-numbers');
    if (!editor || !lineNums) return;
    const lines = editor.value.split('\n').length;
    let html = '';
    for (let i = 1; i <= lines; i++) html += `${i}<br>`;
    lineNums.innerHTML = html;
  }

  // --- Bootstrap & Wiring ---
  async function bootstrap() {
    const canvas = document.getElementById('glcanvas');
    const renderer = new DatamoshRenderer(canvas);
    const library = new ImageLibrary();
    const audio = new AudioEngine();
    const mouse = new MouseTracker(canvas);

    const ok = await library.init();
    if (!ok) {
      alert('Could not initialize image library.');
      return;
    }

    const director = new InfinityDirector(library, renderer, audio, mouse);
    await director.init();

    const sequencer = new GlitchSequencer(director, renderer);
    const recorder = new PerformanceRecorder(sequencer);
    director.recorder = recorder;

    const lfo = new LfoEngine();
    director.lfo = lfo;

    const playlistVJ = new PlaylistVJEngine(sequencer, director, renderer, library);
    sequencer.playlistVJ = playlistVJ;

    // Embed mode (la.playa visualizer): chrome-less, option-driven, audio
    // fed by the embedder over postMessage. `embed=1` in the URL, or the
    // embed-mode body class (embed.html sets it, so /embed/ is always
    // embed mode). Options are parsed once here and applied late in
    // bootstrap (after the sequencer wiring) so every control exists.
    const urlParams = new URLSearchParams(window.location.search);
    const isEmbed = urlParams.get('embed') === '1' || document.body.classList.contains('embed-mode');

    function onResize() {
      renderer.resize(window.innerWidth, window.innerHeight);
    }
    window.addEventListener('resize', onResize);
    onResize();

    // Resizers
    const panelLeft = document.getElementById('panel-left');
    const panelRight = document.getElementById('panel-right');
    const panelBottom = document.getElementById('panel-bottom');
    const resizerLeft = document.getElementById('resizer-left');
    const resizerRight = document.getElementById('resizer-right');
    const resizerBottom = document.getElementById('resizer-bottom');

    function setupColResizer(handle, isLeft) {
      let isDragging = false;
      handle.addEventListener('mousedown', () => {
        isDragging = true;
        handle.classList.add('dragging');
        document.body.style.cursor = 'col-resize';
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        if (isLeft) {
          const newW = Math.max(220, Math.min(520, e.clientX));
          document.documentElement.style.setProperty('--left-width', `${newW}px`);
        } else {
          const newW = Math.max(240, Math.min(540, window.innerWidth - e.clientX));
          document.documentElement.style.setProperty('--right-width', `${newW}px`);
        }
      });

      window.addEventListener('mouseup', () => {
        if (isDragging) {
          isDragging = false;
          handle.classList.remove('dragging');
          document.body.style.cursor = 'default';
        }
      });
    }

    function setupRowResizer(handle) {
      let isDragging = false;
      handle.addEventListener('mousedown', () => {
        isDragging = true;
        handle.classList.add('dragging');
        document.body.style.cursor = 'row-resize';
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const newH = Math.max(120, Math.min(420, window.innerHeight - e.clientY));
        document.documentElement.style.setProperty('--bottom-height', `${newH}px`);
      });

      window.addEventListener('mouseup', () => {
        if (isDragging) {
          isDragging = false;
          handle.classList.remove('dragging');
          document.body.style.cursor = 'default';
        }
      });
    }

    setupColResizer(resizerLeft, true);
    setupColResizer(resizerRight, false);
    setupRowResizer(resizerBottom);

    function togglePanel(panel) {
      panel.classList.toggle('collapsed');
    }

    document.getElementById('btn-collapse-left').addEventListener('click', () => togglePanel(panelLeft));
    document.getElementById('btn-collapse-right').addEventListener('click', () => togglePanel(panelRight));
    document.getElementById('btn-collapse-bottom').addEventListener('click', () => togglePanel(panelBottom));

    document.getElementById('dock-btn-left').addEventListener('click', () => panelLeft.classList.remove('collapsed'));
    document.getElementById('dock-btn-right').addEventListener('click', () => panelRight.classList.remove('collapsed'));
    document.getElementById('dock-btn-bottom').addEventListener('click', () => panelBottom.classList.remove('collapsed'));

    document.getElementById('btn-toggle-left').addEventListener('click', () => togglePanel(panelLeft));
    document.getElementById('btn-toggle-right').addEventListener('click', () => togglePanel(panelRight));
    document.getElementById('btn-toggle-bottom').addEventListener('click', () => togglePanel(panelBottom));

    // Wallpaper Mode
    const btnWallpaperMode = document.getElementById('btn-wallpaper-mode');
    const btnHudToggle = document.getElementById('btn-hud-toggle');
    function toggleWallpaperMode() {
      document.body.classList.toggle('wallpaper-mode');
      const inWallpaper = document.body.classList.contains('wallpaper-mode');
      if (btnWallpaperMode) btnWallpaperMode.classList.toggle('btn-accent', !inWallpaper);
      if (btnHudToggle) {
        btnHudToggle.textContent = inWallpaper ? '⚙ SHOW CONTROLS' : '✕ MINIMIZE';
        btnHudToggle.classList.toggle('btn-accent', inWallpaper);
      }
    }
    if (btnWallpaperMode) btnWallpaperMode.addEventListener('click', toggleWallpaperMode);
    if (btnHudToggle) btnHudToggle.addEventListener('click', toggleWallpaperMode);

    // Double-click wallpaper canvas to toggle controls (studio only —
    // the embed has no chrome to reveal, so the toggle is disabled).
    const viewportEl = document.getElementById('viewport');
    if (viewportEl && !isEmbed) {
      viewportEl.addEventListener('dblclick', (e) => {
        if (e.target.id === 'glcanvas' || e.target.id === 'viewport' || document.body.classList.contains('wallpaper-mode')) {
          toggleWallpaperMode();
        }
      });
    }

    // Auto-engage wallpaper mode if requested via URL query param
    // (studio only — the embed hides its chrome with CSS instead).
    if (!isEmbed && (urlParams.get('mode') === 'wallpaper' || urlParams.has('wallpaper'))) {
      toggleWallpaperMode();
      if (urlParams.get('keepbar') === '1' || urlParams.has('keepbar') || !urlParams.has('hidebar')) {
        document.body.classList.add('keep-topbar');
      }
    }
    // Studio default: ?autovj / ?wallpaper engages generative mode. The
    // embed owns its own mode selection (autovj defaults ON there), so
    // this block is skipped in embed mode — autovj=0 must mean OFF.
    // Narrow screens count as autovj-on too (mobile loads alive), unless
    // ?autovj=0 is explicitly present.
    const autovjOff = urlParams.get('autovj') === '0';
    if (!isEmbed && !autovjOff && (urlParams.has('autovj') || urlParams.has('wallpaper') || urlParams.get('mode') === 'wallpaper' || isNarrowLayout())) {
      if (playlistVJ) {
        playlistVJ.setMode('generative');
      }
    }

    // Desktop Clock in Top Bar
    const clockEl = document.getElementById('desktop-clock');
    if (clockEl) {
      function updateClock() {
        const d = new Date();
        clockEl.textContent = d.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      }
      updateClock();
      setInterval(updateClock, 1000);
    }

    document.getElementById('btn-fullscreen').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });

    // --- MOBILE LAYOUT (max-width: 768px) ---
    // Floating pills up top, bottom tab bar, panels as half-height
    // sheets. Desktop is untouched: everything here is gated on the
    // narrow-screen media query, and all state lives on the existing
    // controls — the pills ARE the top-bar buttons, restyled by CSS,
    // and the sheets ARE the existing panels, restyled by CSS.
    function initMobileLayout() {
      const panelMore = document.getElementById('panel-more');
      const hintPill = document.getElementById('mobile-hint-pill');
      const audioDeck = document.querySelector('.audio-transport-deck');
      const audioSlot = document.getElementById('more-audio-slot');
      const titleEl = document.querySelector('.app-title');
      const btnWallpaper = document.getElementById('btn-wallpaper-mode');
      const viewportEl = document.getElementById('viewport');
      const sheets = [panelLeft, panelRight, panelBottom, panelMore].filter(Boolean);
      const tabs = Array.from(document.querySelectorAll('.mobile-tab'));

      const fullTitle = titleEl ? titleEl.textContent : '';
      const fullWallpaperLabel = btnWallpaper ? btnWallpaper.textContent : '';
      let savedCollapsed = null; // desktop collapsed state, restored on exit
      let audioHome = null; // { parent, next } for the audio deck

      // Short pill labels on narrow screens; full labels on desktop.
      // Play + auto-vj are also rewritten by sequencer.play/pause and
      // playlistVJ.setMode with the same narrow check, so a breakpoint
      // crossing re-syncs them here.
      function syncPillLabels() {
        if (titleEl) titleEl.textContent = isNarrowLayout() ? '343·E²' : fullTitle;
        if (btnWallpaper) btnWallpaper.textContent = isNarrowLayout() ? '👁' : fullWallpaperLabel;
        const btnPlay = document.getElementById('btn-seq-play');
        if (btnPlay) {
          btnPlay.textContent = isNarrowLayout()
            ? (sequencer.isPlaying ? '⏸' : '▶')
            : (sequencer.isPlaying ? '⏸ PAUSE' : '▶ PLAY');
        }
        const btnVJ = document.getElementById('btn-toggle-autovj');
        if (btnVJ) {
          btnVJ.textContent = isNarrowLayout()
            ? '🎲'
            : (playlistVJ && playlistVJ.mode === 'generative' ? '🎲 Auto-VJ: ON' : '🎲 Auto-VJ');
        }
      }

      function closeAllSheets() {
        sheets.forEach((s) => s.classList.add('collapsed'));
      }
      function openSheet(panel) {
        sheets.forEach((s) => s.classList.toggle('collapsed', s !== panel));
      }
      function syncTabs() {
        tabs.forEach((tab) => {
          const panel = document.getElementById(tab.dataset.panel);
          const open = panel && !panel.classList.contains('collapsed');
          tab.classList.toggle('active', !!open);
          tab.setAttribute('aria-pressed', open ? 'true' : 'false');
        });
      }

      // Tabs: tap to open, tap again to close. One sheet at a time.
      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const panel = document.getElementById(tab.dataset.panel);
          if (!panel) return;
          dismissHint();
          if (panel.classList.contains('collapsed')) openSheet(panel);
          else panel.classList.add('collapsed');
          syncTabs();
        });
      });

      // Keep tabs in sync when a sheet is closed any other way (its own
      // collapse button, a canvas tap, a drag-down close, ...).
      if (typeof MutationObserver === 'function') {
        const tabSync = new MutationObserver(syncTabs);
        sheets.forEach((s) => tabSync.observe(s, { attributes: true, attributeFilter: ['class'] }));
      }

      const btnCollapseMore = document.getElementById('btn-collapse-more');
      if (btnCollapseMore && panelMore) {
        btnCollapseMore.addEventListener('click', () => panelMore.classList.add('collapsed'));
      }

      // More-sheet buttons delegate to the existing controls by clicking
      // them, so no behaviour is duplicated. Opening the orchestrator
      // or clean view also closes any open sheet first.
      function delegateClick(srcId, dstId, closeFirst) {
        const src = document.getElementById(srcId);
        const dst = document.getElementById(dstId);
        if (src && dst) {
          src.addEventListener('click', () => {
            if (closeFirst) closeAllSheets();
            dst.click();
          });
        }
      }
      delegateClick('more-btn-orch', 'btn-toggle-script', true);
      delegateClick('more-btn-rec', 'btn-seq-record', false);
      delegateClick('more-btn-fullscreen', 'btn-fullscreen', false);
      delegateClick('more-btn-clean', 'btn-wallpaper-mode', true);

      // Tap (not drag) on the canvas closes any open sheet.
      let tapStart = null;
      if (viewportEl) {
        viewportEl.addEventListener('pointerdown', (e) => {
          tapStart = { x: e.clientX, y: e.clientY, t: Date.now() };
        });
        viewportEl.addEventListener('pointerup', (e) => {
          if (!tapStart) return;
          const moved = Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y);
          const dt = Date.now() - tapStart.t;
          tapStart = null;
          if (moved < 10 && dt < 400) closeAllSheets();
        });
      }

      // Drag a sheet's header to resize it: up expands to 85dvh, down
      // past the threshold closes it, otherwise it snaps back to 50dvh.
      sheets.forEach((sheet) => {
        const header = sheet.querySelector('.panel-header');
        if (!header) return;
        header.addEventListener('pointerdown', (e) => {
          if (!isNarrowLayout()) return;
          if (e.target.closest('button, select, input, a')) return;
          const startY = e.clientY;
          const startH = sheet.getBoundingClientRect().height;
          const vh = window.innerHeight;
          let curH = startH;
          const onMove = (ev) => {
            curH = Math.max(vh * 0.3, Math.min(vh * 0.88, startH + (startY - ev.clientY)));
            sheet.style.setProperty('--mobile-sheet-height', `${curH}px`);
          };
          const onUp = (ev) => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            if (ev.clientY - startY > 120 || curH < vh * 0.35) {
              sheet.classList.add('collapsed');
              sheet.style.setProperty('--mobile-sheet-height', '50dvh');
            } else if (curH > vh * 0.67) {
              sheet.style.setProperty('--mobile-sheet-height', '85dvh');
            } else {
              sheet.style.setProperty('--mobile-sheet-height', '50dvh');
            }
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
          window.addEventListener('pointercancel', onUp);
        });
      });

      // Hint pill: shows on first load, fades after the first touch,
      // never shows again that session.
      const HINT_SEEN_KEY = '343-mobile-hint-seen';
      function maybeShowHint() {
        if (!hintPill) return;
        let seen = false;
        try { seen = sessionStorage.getItem(HINT_SEEN_KEY) === '1'; } catch (err) { /* private mode */ }
        hintPill.classList.toggle('hint-gone', seen || !isNarrowLayout());
      }
      function dismissHint() {
        if (!hintPill || hintPill.classList.contains('hint-gone')) return;
        hintPill.classList.add('hint-gone');
        try { sessionStorage.setItem(HINT_SEEN_KEY, '1'); } catch (err) { /* ignore */ }
      }
      if (viewportEl) viewportEl.addEventListener('pointerdown', dismissHint, { once: true });

      // Entering mobile: collapse all sheets, move the audio deck into
      // More, shorten pill labels. Leaving mobile: restore the desktop
      // collapsed state, move the deck back, restore full labels.
      function applyMobile(on) {
        if (on) {
          savedCollapsed = {};
          sheets.forEach((s) => { savedCollapsed[s.id] = s.classList.contains('collapsed'); });
          closeAllSheets();
          if (audioDeck && audioSlot && audioDeck.parentElement !== audioSlot) {
            audioHome = { parent: audioDeck.parentElement, next: audioDeck.nextSibling };
            audioSlot.appendChild(audioDeck);
          }
        } else {
          if (savedCollapsed) {
            sheets.forEach((s) => s.classList.toggle('collapsed', !!savedCollapsed[s.id]));
            savedCollapsed = null;
          }
          if (audioDeck && audioHome && audioDeck.parentElement !== audioHome.parent) {
            audioHome.parent.insertBefore(audioDeck, audioHome.next);
            audioHome = null;
          }
          if (panelMore) panelMore.classList.add('collapsed');
        }
        syncPillLabels();
        maybeShowHint();
        syncTabs();
      }

      const mobileMQ = window.matchMedia('(max-width: 768px)');
      if (typeof mobileMQ.addEventListener === 'function') {
        mobileMQ.addEventListener('change', (e) => applyMobile(e.matches));
      } else if (typeof mobileMQ.addListener === 'function') {
        mobileMQ.addListener((e) => applyMobile(e.matches));
      }
      applyMobile(mobileMQ.matches);
    }
    initMobileLayout();

    // Populate Specimen Filmstrip
    const filmstrip = document.getElementById('filmstrip-container');
    function renderFilmstrip(filter = 'all') {
      filmstrip.innerHTML = '';
      const items = filter === 'all' ? library.images : library.pools[filter] || [];
      if (!items.length) {
        filmstrip.innerHTML = '<div style="padding:20px 24px;color:var(--text-dim);font-family:var(--font-mono);font-size:11px;letter-spacing:1px;text-align:center;width:100%;">DRAG & DROP ANY .JPG / .PNG / .WEBP IMAGES ANYWHERE ON WINDOW TO LOAD</div>';
        return;
      }
      
      items.forEach(item => {
        const div = document.createElement('div');
        div.className = 'film-item';
        div.innerHTML = `
          <img src="${item.path}" loading="lazy" alt="${item.filename}" />
          <div class="film-item-overlay">${item.orientation.toUpperCase()}<br>Click to Load</div>
        `;
        div.addEventListener('click', () => {
          const stemTarget = item.orientation === 'landscape' ? 0 : (item.orientation === 'square' ? 1 : 2);
          director.swapStem(stemTarget, null, item);
        });
        filmstrip.appendChild(div);
      });
    }
    library.onImagesUpdated = () => renderFilmstrip('all');
    renderFilmstrip('all');

    // Drag & Drop image files directly onto window
    window.addEventListener('dragover', (e) => e.preventDefault());
    window.addEventListener('drop', async (e) => {
      e.preventDefault();
      const files = Array.from(e.dataTransfer.files).filter(f => /\.(jpe?g|png|webp|gif)$/i.test(f.name));
      if (!files.length) return;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const blobUrl = URL.createObjectURL(file);
        const orientation = i % 3 === 0 ? 'landscape' : (i % 3 === 1 ? 'square' : 'portrait');
        library.addRuntimeImage(blobUrl, file.name, orientation);

        try {
          fetch('/api/upload', {
            method: 'POST',
            headers: { 'X-Filename': encodeURIComponent(file.name) },
            body: file
          }).catch(() => {});
        } catch (err) {}
      }

      await director.swapStem(0);
      await director.swapStem(1);
      await director.swapStem(2);
      renderFilmstrip('all');
    });

    document.querySelectorAll('.btn-filter').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.btn-filter').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderFilmstrip(btn.getAttribute('data-filter'));
      });
    });

    // --- Right Panel Glitch FX Inspector ---
    const selectActiveFx = document.getElementById('select-active-fx');
    const fxParamIntensity = document.getElementById('fx-param-intensity');
    const fxParamIntensityVal = document.getElementById('fx-param-intensity-val');
    const fxParamDecay = document.getElementById('fx-param-decay');
    const fxParamDecayVal = document.getElementById('fx-param-decay-val');
    const btnFxTriggerNow = document.getElementById('btn-fx-trigger-now');
    const btnFxLatch = document.getElementById('btn-fx-latch');
    const btnFxClearAll = document.getElementById('btn-fx-clear-all');
    const fxCustomOptions = document.getElementById('fx-custom-options');

    function updateRackInspector() {
      const activeKey = selectActiveFx.value;
      const env = renderer.fx[activeKey];
      if (!env) return;

      fxParamIntensity.value = env.intensity;
      fxParamIntensityVal.textContent = `${Math.round(env.intensity * 100)}%`;
      fxParamDecay.value = env.decayTime;
      fxParamDecayVal.textContent = `${env.decayTime.toFixed(1)}s`;

      btnFxLatch.textContent = env.latch ? 'LATCH: ON' : 'LATCH: OFF';
      btnFxLatch.classList.toggle('btn-solo', env.latch);

      let html = `<span class="col-title">${activeKey.toUpperCase()} CUSTOM PARAMS</span>`;

      if (activeKey === 'ascii') {
        const currentPalIdx = env.params.paletteIndex || 0;
        let paletteOptions = '';
        ASCII_PALETTES.forEach((p, idx) => {
          paletteOptions += `<option value="${idx}" ${currentPalIdx === idx ? 'selected' : ''}>${p.name}</option>`;
        });

        html += `
          <div class="card-row">
            <label>ARRANGE</label>
            <select id="opt-ascii-layout" title="Grid Conforming vs Freeform vs Break-Apart">
              <option value="1" ${(env.params.layout === undefined || env.params.layout === 1) ? 'selected' : ''}>Freeform Organic Drift</option>
              <option value="2" ${env.params.layout === 2 ? 'selected' : ''}>Glitché Break-Apart & Zoom (Mouse)</option>
              <option value="0" ${env.params.layout === 0 ? 'selected' : ''}>Strict Monospace Grid</option>
            </select>
          </div>
          <div class="card-fader">
            <label>SCATTER</label>
            <input type="range" id="opt-ascii-scatter" min="0.0" max="1.0" step="0.05" value="${env.params.scatter !== undefined ? env.params.scatter : 0.5}" />
            <span class="val-display" id="opt-ascii-scatter-val">${Math.round((env.params.scatter !== undefined ? env.params.scatter : 0.5) * 100)}%</span>
          </div>
          <div class="card-row">
            <label>TONE FOCUS</label>
            <select id="opt-ascii-focus" title="Tone Range: Full, Shadows, or Highlights">
              <option value="0" ${(!env.params.toneFocus || env.params.toneFocus === 0) ? 'selected' : ''}>Full Dynamic Range</option>
              <option value="1" ${env.params.toneFocus === 1 ? 'selected' : ''}>Shadows Focus (Dark Contours)</option>
              <option value="2" ${env.params.toneFocus === 2 ? 'selected' : ''}>Highlights Focus (Bright Bloom)</option>
            </select>
          </div>
          <div class="card-row">
            <label>COLOR</label>
            <select id="opt-ascii-color" title="Color Palette">
              <option value="0" ${(!env.params.colorMode || env.params.colorMode === 0) ? 'selected' : ''}>Full Color (Match Source Image)</option>
              <option value="1" ${env.params.colorMode === 1 ? 'selected' : ''}>Shadows Contour Palette (Obsidian/Cyan)</option>
              <option value="2" ${env.params.colorMode === 2 ? 'selected' : ''}>Highlights Radiant Bloom (Amber/Gold)</option>
              <option value="3" ${env.params.colorMode === 3 ? 'selected' : ''}>Cyberpunk Electric Cyan</option>
              <option value="4" ${env.params.colorMode === 4 ? 'selected' : ''}>Retro Amber CRT</option>
              <option value="5" ${env.params.colorMode === 5 ? 'selected' : ''}>Matrix Terminal Green</option>
              <option value="6" ${env.params.colorMode === 6 ? 'selected' : ''}>Ghost White Monochromatic</option>
            </select>
          </div>
          <div class="card-row">
            <label>PALETTE</label>
            <select id="opt-ascii-palette">
              ${paletteOptions}
            </select>
          </div>
          <div class="card-row">
            <label>MODE</label>
            <select id="opt-ascii-mode" title="Palette reading mode (gigglebitch)">
              <option value="0" ${(!env.params.mode || env.params.mode === 0) ? 'selected' : ''}>Ramp (written order)</option>
              <option value="1" ${env.params.mode === 1 ? 'selected' : ''}>Density (sorted by ink)</option>
              <option value="2" ${env.params.mode === 2 ? 'selected' : ''}>Second (band + saturation)</option>
              <option value="3" ${env.params.mode === 3 ? 'selected' : ''}>Bag (brightness odds)</option>
            </select>
          </div>
          <div class="card-row">
            <label>STOCHASTIC</label>
            <input type="checkbox" id="opt-ascii-stochastic" ${env.params.stochastic ? 'checked' : ''} title="Gaussian jitter around the ramp index" />
          </div>
          <div class="card-fader">
            <label>CELL SIZE</label>
            <input type="range" id="opt-ascii-cell" min="8" max="28" step="2" value="${env.params.cellSize || 14}" />
            <span class="val-display" id="opt-ascii-cell-val">${env.params.cellSize || 14}px</span>
          </div>
        `;
      } else if (activeKey === 'pixelsort') {
        html += `
          <div class="card-row">
            <label>DIRECTION</label>
            <select id="opt-sort-dir">
              <option value="0" ${env.params.dir === 0 ? 'selected' : ''}>Vertical Fall</option>
              <option value="1" ${env.params.dir === 1 ? 'selected' : ''}>Horizontal Smear</option>
            </select>
          </div>
          <div class="card-fader">
            <label>THRESHOLD</label>
            <input type="range" id="opt-sort-thresh" min="0.1" max="0.9" step="0.05" value="${env.params.thresh || 0.55}" />
            <span class="val-display" id="opt-sort-thresh-val">${Math.round((env.params.thresh || 0.55) * 100)}%</span>
          </div>
        `;
      } else if (activeKey === 'jpeg') {
        html += `
          <div class="card-fader">
            <label>BLOCK SIZE</label>
            <input type="range" id="opt-jpeg-size" min="12" max="48" step="4" value="${env.params.blockSize || 24}" />
            <span class="val-display" id="opt-jpeg-size-val">${env.params.blockSize || 24}px</span>
          </div>
        `;
      } else if (activeKey === 'crt') {
        html += `
          <div class="card-fader">
            <label>CURVATURE</label>
            <input type="range" id="opt-crt-curve" min="0.3" max="2.0" step="0.1" value="${env.params.curvature || 1.0}" />
            <span class="val-display" id="opt-crt-curve-val">${(env.params.curvature || 1.0).toFixed(1)}x</span>
          </div>
        `;
      } else if (activeKey === 'dither') {
        html += `
          <div class="card-fader">
            <label>LEVELS</label>
            <input type="range" id="opt-dither-levels" min="2" max="8" step="1" value="${env.params.levels || 4}" />
            <span class="val-display" id="opt-dither-levels-val">${env.params.levels || 4}</span>
          </div>
        `;
      } else if (activeKey === 'slitscan') {
        html += `
          <div class="card-fader">
            <label>WAVE SPEED</label>
            <input type="range" id="opt-slit-speed" min="0.4" max="3.0" step="0.2" value="${env.params.speed || 1.2}" />
            <span class="val-display" id="opt-slit-speed-val">${(env.params.speed || 1.2).toFixed(1)}x</span>
          </div>
        `;
      } else {
        html += `<div style="color:var(--text-muted);font-size:9px;padding:4px 0;">Envelope modulation active. Customize using Intensity & Decay sliders above.</div>`;
      }

      fxCustomOptions.innerHTML = html;

      if (activeKey === 'ascii') {
        document.getElementById('opt-ascii-layout').addEventListener('change', (e) => {
          env.params.layout = parseInt(e.target.value, 10);
        });
        document.getElementById('opt-ascii-scatter').addEventListener('input', (e) => {
          env.params.scatter = parseFloat(e.target.value);
          document.getElementById('opt-ascii-scatter-val').textContent = `${Math.round(env.params.scatter * 100)}%`;
        });
        document.getElementById('opt-ascii-focus').addEventListener('change', (e) => {
          env.params.toneFocus = parseInt(e.target.value, 10);
        });
        document.getElementById('opt-ascii-palette').addEventListener('change', (e) => {
          const palIdx = parseInt(e.target.value, 10);
          env.params.paletteIndex = palIdx;
          renderer.applyAsciiPalette();
          recorder.logEvent('fx.ascii', `set_palette=${ASCII_PALETTES[palIdx].id}`);
        });
        document.getElementById('opt-ascii-mode').addEventListener('change', (e) => {
          env.params.mode = parseInt(e.target.value, 10);
          renderer.applyAsciiPalette();
          recorder.logEvent('fx.ascii', `set_palette_mode=${e.target.value}`);
        });
        document.getElementById('opt-ascii-stochastic').addEventListener('change', (e) => {
          env.params.stochastic = e.target.checked ? 1 : 0;
        });
        document.getElementById('opt-ascii-color').addEventListener('change', (e) => {
          env.params.colorMode = parseInt(e.target.value, 10);
        });
        document.getElementById('opt-ascii-cell').addEventListener('input', (e) => {
          env.params.cellSize = parseFloat(e.target.value);
          document.getElementById('opt-ascii-cell-val').textContent = `${env.params.cellSize}px`;
        });
      } else if (activeKey === 'pixelsort') {
        document.getElementById('opt-sort-dir').addEventListener('change', (e) => {
          env.params.dir = parseInt(e.target.value, 10);
        });
        document.getElementById('opt-sort-thresh').addEventListener('input', (e) => {
          env.params.thresh = parseFloat(e.target.value);
          document.getElementById('opt-sort-thresh-val').textContent = `${Math.round(env.params.thresh * 100)}%`;
        });
      } else if (activeKey === 'jpeg') {
        document.getElementById('opt-jpeg-size').addEventListener('input', (e) => {
          env.params.blockSize = parseFloat(e.target.value);
          document.getElementById('opt-jpeg-size-val').textContent = `${env.params.blockSize}px`;
        });
      } else if (activeKey === 'crt') {
        document.getElementById('opt-crt-curve').addEventListener('input', (e) => {
          env.params.curvature = parseFloat(e.target.value);
          document.getElementById('opt-crt-curve-val').textContent = `${env.params.curvature.toFixed(1)}x`;
        });
      } else if (activeKey === 'dither') {
        document.getElementById('opt-dither-levels').addEventListener('input', (e) => {
          env.params.levels = parseFloat(e.target.value);
          document.getElementById('opt-dither-levels-val').textContent = `${env.params.levels}`;
        });
      } else if (activeKey === 'slitscan') {
        document.getElementById('opt-slit-speed').addEventListener('input', (e) => {
          env.params.speed = parseFloat(e.target.value);
          document.getElementById('opt-slit-speed-val').textContent = `${env.params.speed.toFixed(1)}x`;
        });
      }
    }

    selectActiveFx.addEventListener('change', updateRackInspector);

    fxParamIntensity.addEventListener('input', (e) => {
      const env = renderer.fx[selectActiveFx.value];
      if (env) {
        env.intensity = parseFloat(e.target.value);
        fxParamIntensityVal.textContent = `${Math.round(env.intensity * 100)}%`;
      }
    });

    fxParamDecay.addEventListener('input', (e) => {
      const env = renderer.fx[selectActiveFx.value];
      if (env) {
        env.decayTime = parseFloat(e.target.value);
        fxParamDecayVal.textContent = `${env.decayTime.toFixed(1)}s`;
      }
    });

    btnFxTriggerNow.addEventListener('click', () => {
      const activeKey = selectActiveFx.value;
      const env = renderer.fx[activeKey];
      if (env) {
        env.trigger();
        recorder.logEvent(`fx.${activeKey}`, `trigger intensity=${env.intensity.toFixed(2)} decay=${env.decayTime.toFixed(1)}s`);
      }
    });

    btnFxLatch.addEventListener('click', () => {
      const activeKey = selectActiveFx.value;
      const env = renderer.fx[activeKey];
      if (env) {
        const latched = env.toggleLatch();
        btnFxLatch.textContent = latched ? 'LATCH: ON' : 'LATCH: OFF';
        btnFxLatch.classList.toggle('btn-solo', latched);
        recorder.logEvent(`fx.${activeKey}`, `latch=${latched}`);
      }
    });

    btnFxClearAll.addEventListener('click', () => {
      renderer.clearAllFx();
      updateRackInspector();
      recorder.logEvent('fx.all', 'reset');
    });

    document.querySelectorAll('.btn-fx-tile').forEach(btn => {
      btn.addEventListener('click', () => {
        const fxKey = btn.getAttribute('data-fx');
        selectActiveFx.value = fxKey;
        renderer.triggerFx(fxKey);
        updateRackInspector();
        recorder.logEvent(`fx.${fxKey}`, 'trigger');
      });
    });

    updateRackInspector();

    // Mouse Mode & Glitch Brushes Synchronization
    const selectMouseMode = document.getElementById('select-mouse-mode');
    const topSelectMouseMode = document.getElementById('top-select-mouse-mode');
    const sideSelectMouseMode = document.getElementById('side-select-mouse-mode');
    const mouseBadge = document.getElementById('mouse-status-badge');

    const mouseModeMap = {
      'smear': 0, 'xray': 1, 'ripple': 2, 'off': 3,
      'brush-ascii': 10, 'brush-chroma': 11, 'brush-scanlines': 12,
      'brush-jpeg': 13, 'brush-dither': 14, 'brush-pixelsort': 15,
      'brush-vhs': 16, 'brush-crt': 17, 'brush-bitcrush': 18, 'brush-slitscan': 19
    };

    const mouseModeLabels = {
      'smear': 'MOUSE: FLUID SMEAR',
      'xray': 'MOUSE: X-RAY LENS',
      'ripple': 'MOUSE: RIPPLE WAVE',
      'off': 'MOUSE: OFF',
      'brush-ascii': 'BRUSH: ASCII GHOST',
      'brush-chroma': 'BRUSH: RGB SPLIT',
      'brush-scanlines': 'BRUSH: SCANLINE TEAR',
      'brush-jpeg': 'BRUSH: JPEG CORRUPT',
      'brush-dither': 'BRUSH: BAYER DITHER',
      'brush-pixelsort': 'BRUSH: PIXEL SORT',
      'brush-vhs': 'BRUSH: VHS TRACKING',
      'brush-crt': 'BRUSH: CRT WARP',
      'brush-bitcrush': 'BRUSH: BITCRUSH',
      'brush-slitscan': 'BRUSH: SLIT-SCAN'
    };

    function setMouseMode(val) {
      mouse.mode = mouseModeMap[val] !== undefined ? mouseModeMap[val] : 0;
      if (mouseBadge) mouseBadge.textContent = mouseModeLabels[val] || 'MOUSE: CUSTOM';
      if (selectMouseMode && selectMouseMode.value !== val) selectMouseMode.value = val;
      if (topSelectMouseMode && topSelectMouseMode.value !== val) topSelectMouseMode.value = val;
      if (sideSelectMouseMode && sideSelectMouseMode.value !== val) sideSelectMouseMode.value = val;

      if (mouseBadge) {
        if (val.startsWith('brush-')) {
          mouseBadge.style.color = 'var(--accent-cyan)';
          mouseBadge.style.borderColor = 'var(--accent-cyan)';
        } else {
          mouseBadge.style.color = 'var(--accent-purple)';
          mouseBadge.style.borderColor = 'rgba(187,0,255,0.4)';
        }
      }
      recorder.logEvent('mouse', `mode=${val}`);
    }

    if (selectMouseMode) selectMouseMode.addEventListener('change', (e) => setMouseMode(e.target.value));
    if (topSelectMouseMode) topSelectMouseMode.addEventListener('change', (e) => setMouseMode(e.target.value));
    if (sideSelectMouseMode) sideSelectMouseMode.addEventListener('change', (e) => setMouseMode(e.target.value));

    // Clicking the status badge cycles through the top modes
    if (mouseBadge) {
      const cycleModes = ['smear', 'xray', 'ripple', 'brush-ascii', 'brush-chroma'];
      mouseBadge.addEventListener('click', () => {
        const curVal = topSelectMouseMode ? topSelectMouseMode.value : 'smear';
        const curIdx = cycleModes.indexOf(curVal);
        const nextVal = cycleModes[(curIdx + 1) % cycleModes.length];
        setMouseMode(nextVal);
      });
    }

    // Brush Strength & Radius Synchronization
    const paramMouseStrength = document.getElementById('param-mouse-strength');
    const paramMouseStrengthVal = document.getElementById('param-mouse-strength-val');
    const topParamMouseStrength = document.getElementById('top-param-mouse-strength');
    const paramMouseRadius = document.getElementById('param-mouse-radius');
    const paramMouseRadiusVal = document.getElementById('param-mouse-radius-val');

    function setMouseStrength(val) {
      mouse.strength = parseFloat(val);
      if (paramMouseStrength && paramMouseStrength.value != val) paramMouseStrength.value = val;
      if (topParamMouseStrength && topParamMouseStrength.value != val) topParamMouseStrength.value = val;
      if (paramMouseStrengthVal) paramMouseStrengthVal.textContent = `${Math.round(mouse.strength * 100)}%`;
      recorder.logEvent('mouse', `strength=${mouse.strength.toFixed(2)}`);
    }

    if (paramMouseStrength) {
      paramMouseStrength.addEventListener('input', (e) => setMouseStrength(e.target.value));
    }
    if (topParamMouseStrength) {
      topParamMouseStrength.addEventListener('input', (e) => setMouseStrength(e.target.value));
    }

    if (paramMouseRadius) {
      paramMouseRadius.addEventListener('input', (e) => {
        mouse.radius = parseFloat(e.target.value);
        if (paramMouseRadiusVal) paramMouseRadiusVal.textContent = `${Math.round(mouse.radius * 100)}%`;
        recorder.logEvent('mouse', `radius=${mouse.radius.toFixed(2)}`);
      });
    }

    // Mouse Mirror Symmetry Synchronization
    const topBtnMouseMirror = document.getElementById('top-btn-mouse-mirror');
    const sideSelectMouseMirror = document.getElementById('side-select-mouse-mirror');

    const mirrorLabels = ['🪞 MIRROR: OFF', '🪞 MIRROR: VERT', '🪞 MIRROR: HORIZ', '🪞 MIRROR: QUAD'];

    function setMouseMirror(mode) {
      mode = parseInt(mode) || 0;
      mouse.mirrorMode = mode;
      if (sideSelectMouseMirror && parseInt(sideSelectMouseMirror.value) !== mode) {
        sideSelectMouseMirror.value = mode.toString();
      }
      if (topBtnMouseMirror) {
        topBtnMouseMirror.textContent = mirrorLabels[mode] || '🪞 MIRROR: OFF';
        if (mode > 0) {
          topBtnMouseMirror.classList.add('btn-accent');
        } else {
          topBtnMouseMirror.classList.remove('btn-accent');
        }
      }
      recorder.logEvent('mouse', `mirror=${mode}`);
    }

    if (topBtnMouseMirror) {
      topBtnMouseMirror.addEventListener('click', () => {
        const nextMode = (mouse.mirrorMode + 1) % 4;
        setMouseMirror(nextMode);
      });
    }

    if (sideSelectMouseMirror) {
      sideSelectMouseMirror.addEventListener('change', (e) => {
        setMouseMirror(e.target.value);
      });
    }

    // Audio & Master
    const btnMic = document.getElementById('btn-audio-mic');
    const btnSystem = document.getElementById('btn-audio-system');
    const audioBadge = document.getElementById('audio-status-badge');
    const paramAudioGain = document.getElementById('param-audio-gain');
    const paramAudioGainVal = document.getElementById('param-audio-gain-val');
    const paramMosh = document.getElementById('param-mosh');
    const paramMoshVal = document.getElementById('param-mosh-val');
    const selectFadeStyle = document.getElementById('select-fade-style');
    const checkDirector = document.getElementById('check-director');
    const btnAutoFx = document.getElementById('btn-auto-fx');

    btnMic.addEventListener('click', async () => {
      if (audio.mode === 'mic') {
        audio.stop();
        audioBadge.textContent = 'AUDIO: OFF';
        audioBadge.classList.remove('active');
        btnMic.classList.remove('btn-accent');
      } else {
        const success = await audio.startMic();
        if (success) {
          audioBadge.textContent = 'AUDIO: MIC LIVE';
          audioBadge.classList.add('active');
          btnMic.classList.add('btn-accent');
          btnSystem.classList.remove('btn-accent');
        } else {
          audioBadge.textContent = 'MIC: UNAVAILABLE';
          audioBadge.classList.remove('active');
          btnMic.classList.remove('btn-accent');
        }
      }
    });

    btnSystem.addEventListener('click', async () => {
      if (audio.mode === 'system') {
        audio.stop();
        audioBadge.textContent = 'AUDIO: OFF';
        audioBadge.classList.remove('active');
        btnSystem.classList.remove('btn-accent');
      } else {
        const success = await audio.startSystemAudio();
        if (success) {
          audioBadge.textContent = 'AUDIO: SYSTEM LIVE';
          audioBadge.classList.add('active');
          btnSystem.classList.add('btn-accent');
          btnMic.classList.remove('btn-accent');
        }
      }
    });

    const topParamAudioGain = document.getElementById('top-param-audio-gain');
    const topAudioGainVal = document.getElementById('top-audio-gain-val');

    function syncAudioGain(val) {
      audio.gain = parseFloat(val);
      const str = `${audio.gain.toFixed(2)}x`;
      if (paramAudioGain) paramAudioGain.value = val;
      if (paramAudioGainVal) paramAudioGainVal.textContent = str;
      if (topParamAudioGain) topParamAudioGain.value = val;
      if (topAudioGainVal) topAudioGainVal.textContent = str;
    }

    if (paramAudioGain) {
      paramAudioGain.addEventListener('input', (e) => syncAudioGain(e.target.value));
    }
    if (topParamAudioGain) {
      topParamAudioGain.addEventListener('input', (e) => syncAudioGain(e.target.value));
    }

    // Reactivity mode picker (bottom panel, next to the gain slider):
    // the engine's own input for how the audio drives the visuals, so
    // the mode can be changed on the 343 site itself, not only from an
    // embedder like la.playa. Same sync pattern as the gain sliders:
    // the picker drives director.setReactivity, and syncReactivitySelect
    // pulls the picker's value back to the live mode whenever the mode
    // changes from outside (?reactivity=, postMessage `set`). A custom
    // mode registered via `set {reactivityDef}` appears as an option
    // so the picker can show it.
    const selectReactivityMode = document.getElementById('select-reactivity-mode');
    const topSelectReactivity = document.getElementById('top-select-reactivity');
    const reactivitySelects = [selectReactivityMode, topSelectReactivity].filter(Boolean);
    function syncReactivitySelect() {
      const cur = director.reactivity;
      for (const sel of reactivitySelects) {
        let has = false;
        for (let i = 0; i < sel.options.length; i++) {
          if (sel.options[i].value === cur) { has = true; break; }
        }
        if (!has) {
          const opt = document.createElement('option');
          opt.value = cur;
          const custom = CUSTOM_REACTIVITY_MODES[cur];
          opt.textContent = custom ? custom.label : cur;
          sel.appendChild(opt);
        }
        sel.value = cur;
      }
    }
    for (const sel of reactivitySelects) {
      sel.addEventListener('change', (e) => {
        director.setReactivity(e.target.value);
        // persist standalone-only, like the player persists its picker;
        // in embed mode the embedder owns the mode
        if (!isEmbed) {
          try { localStorage.setItem('343:reactivity', director.reactivity); } catch (err) {}
        }
        syncReactivitySelect();
      });
    }
    if (!isEmbed) {
      let storedReactivity = null;
      try { storedReactivity = localStorage.getItem('343:reactivity'); } catch (err) {}
      director.setReactivity(urlParams.get('reactivity') || storedReactivity || director.reactivity);
    }
    syncReactivitySelect();

    btnAutoFx.addEventListener('click', () => {
      director.autoFxOnBeat = !director.autoFxOnBeat;
      btnAutoFx.classList.toggle('active', director.autoFxOnBeat);
    });

    document.getElementById('btn-burst-mosh').addEventListener('click', () => {
      renderer.triggerGlitchBurst();
      recorder.logEvent('mosh', 'burst');
    });

    document.getElementById('btn-shuffle-all').addEventListener('click', () => {
      director.swapStem(0, 'landscape');
      director.swapStem(1, 'square');
      director.swapStem(2, 'portrait');
      recorder.logEvent('stems', 'shuffle_all');
    });

    paramMosh.addEventListener('input', (e) => {
      director.moshAmount = parseFloat(e.target.value);
      paramMoshVal.textContent = `${Math.round(director.moshAmount * 100)}%`;
      recorder.logEvent('mosh', `smear=${director.moshAmount.toFixed(2)}`);
    });

    selectFadeStyle.addEventListener('change', (e) => {
      const val = parseInt(e.target.value, 10);
      director.fadeStyle = val === 4 ? Math.floor(Math.random() * 4) : val;
    });

    checkDirector.addEventListener('change', (e) => {
      director.isAutonomous = e.target.checked;
    });

    // LFO Modulation Controls
    const checkLfo = document.getElementById('check-lfo');
    const paramLfoDepth = document.getElementById('param-lfo-depth');
    const paramLfoDepthVal = document.getElementById('param-lfo-depth-val');
    const selectLfoDest = document.getElementById('select-lfo-dest');

    if (checkLfo) {
      checkLfo.addEventListener('change', (e) => {
        lfo.enabled = e.target.checked;
      });
    }

    if (paramLfoDepth) {
      paramLfoDepth.addEventListener('input', (e) => {
        lfo.depth = parseFloat(e.target.value);
        if (paramLfoDepthVal) paramLfoDepthVal.textContent = `${Math.round(lfo.depth * 100)}%`;
      });
    }

    if (selectLfoDest) {
      selectLfoDest.addEventListener('change', (e) => {
        lfo.target = e.target.value;
      });
    }

    // Auto-VJ and Playback Mode Controls
    const btnToggleAutoVJ = document.getElementById('btn-toggle-autovj');
    const selectPlaybackMode = document.getElementById('select-playback-mode');

    if (btnToggleAutoVJ) {
      btnToggleAutoVJ.addEventListener('click', () => {
        const nextMode = playlistVJ.mode === 'generative' ? 'loop' : 'generative';
        playlistVJ.setMode(nextMode);
      });
    }

    if (selectPlaybackMode) {
      selectPlaybackMode.addEventListener('change', (e) => {
        playlistVJ.setMode(e.target.value);
      });
    }

    // Stems Controls
    for (let i = 1; i <= 3; i++) {
      const idx = i - 1;
      const volSlider = document.getElementById(`stem-${i}-vol`);
      const volVal = document.getElementById(`stem-${i}-vol-val`);
      const btnSolo = document.querySelector(`.btn-solo[data-stem="${i}"]`);
      const btnMute = document.querySelector(`.btn-mute[data-stem="${i}"]`);
      const btnSwap = document.querySelector(`.btn-swap[data-stem="${i}"]`);
      const channelElem = document.getElementById(`stem-card-${i}`);

      volSlider.addEventListener('input', (e) => {
        director.stems[idx].vol = parseFloat(e.target.value);
        volVal.textContent = `${Math.round(director.stems[idx].vol * 100)}%`;
        recorder.logEvent(`stem${i}`, `vol=${director.stems[idx].vol.toFixed(2)}`);
      });

      btnSolo.addEventListener('click', () => {
        director.stems[idx].solo = !director.stems[idx].solo;
        btnSolo.classList.toggle('active', director.stems[idx].solo);
        channelElem.classList.toggle('soloed', director.stems[idx].solo);
        recorder.logEvent(`stem${i}`, `solo=${director.stems[idx].solo}`);
      });

      btnMute.addEventListener('click', () => {
        director.stems[idx].mute = !director.stems[idx].mute;
        btnMute.classList.toggle('active', director.stems[idx].mute);
        channelElem.classList.toggle('muted', director.stems[idx].mute);
        recorder.logEvent(`stem${i}`, `mute=${director.stems[idx].mute}`);
      });

      btnSwap.addEventListener('click', () => {
        const pref = idx === 0 ? 'landscape' : (idx === 1 ? 'square' : 'portrait');
        director.swapStem(idx, pref);
      });
    }

    // --- SEQUENCER & ORCHESTRATOR DRAWER WIRING ---
    const orchDrawer = document.getElementById('orchestrator-drawer');
    const btnToggleScript = document.getElementById('btn-toggle-script');
    const btnCloseOrch = document.getElementById('btn-close-orch');
    const btnSeqRecord = document.getElementById('btn-seq-record');
    const btnSeqPlay = document.getElementById('btn-seq-play');
    const selectSeqPresets = document.getElementById('select-seq-presets');
    const btnSeqPresetLoad = document.getElementById('btn-seq-preset-load');
    const btnSeqToggleLoop = document.getElementById('btn-seq-toggle-loop');
    const btnSeqExport = document.getElementById('btn-seq-export-file');
    const dslEditor = document.getElementById('dsl-script-editor');

    // Toggle Orchestrator Drawer
    function toggleOrchDrawer() {
      orchDrawer.classList.toggle('collapsed');
      btnToggleScript.classList.toggle('active', !orchDrawer.classList.contains('collapsed'));
    }
    btnToggleScript.addEventListener('click', toggleOrchDrawer);
    btnCloseOrch.addEventListener('click', toggleOrchDrawer);

    // Initial default script (Cyberpunk preset)
    dslEditor.value = SCENE_PRESETS.cyberpunk;
    updateLineNumbers();
    sequencer.parseDSL(dslEditor.value);

    dslEditor.addEventListener('input', () => {
      updateLineNumbers();
      sequencer.parseDSL(dslEditor.value);
    });

    // Load Presets
    btnSeqPresetLoad.addEventListener('click', () => {
      const presetKey = selectSeqPresets.value;
      if (SCENE_PRESETS[presetKey]) {
        dslEditor.value = SCENE_PRESETS[presetKey];
        updateLineNumbers();
        sequencer.parseDSL(dslEditor.value);
        sequencer.reset();
        sequencer.play();
      }
    });

    // Play / Pause Sequencer
    btnSeqPlay.addEventListener('click', () => {
      if (sequencer.isPlaying) {
        sequencer.pause();
      } else {
        sequencer.parseDSL(dslEditor.value);
        sequencer.play();
      }
    });

    // Toggle Loop
    btnSeqToggleLoop.addEventListener('click', () => {
      sequencer.isLooping = !sequencer.isLooping;
      btnSeqToggleLoop.textContent = sequencer.isLooping ? 'LOOP: ON' : 'LOOP: OFF';
      btnSeqToggleLoop.classList.toggle('active', sequencer.isLooping);
    });

    // Live Recording
    btnSeqRecord.addEventListener('click', () => {
      if (recorder.isRecording) {
        recorder.stop();
      } else {
        recorder.start();
      }
    });

    // Export .glitch script file
    btnSeqExport.addEventListener('click', () => {
      const blob = new Blob([dslEditor.value], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `orchestration-${Date.now()}.glitch`;
      a.click();
    });

    // Keyboard Shortcuts
    const fxIndexMap = {
      'Digit1': 'chroma',
      'Digit2': 'scanlines',
      'Digit3': 'jpeg',
      'Digit4': 'dither',
      'Digit5': 'pixelsort',
      'Digit6': 'ascii',
      'Digit7': 'vhs',
      'Digit8': 'crt',
      'Digit9': 'bitcrush',
      'Digit0': 'slitscan'
    };

    window.addEventListener('keydown', (e) => {
      // Embed mode: the iframe takes no keyboard shortcuts (space would
      // fire mosh bursts, H would toggle wallpaper chrome that isn't there).
      if (isEmbed) return;

      // Don't intercept typing if editing the script in textarea!
      if (document.activeElement === dslEditor) return;

      if (fxIndexMap[e.code]) {
        const fxKey = fxIndexMap[e.code];
        selectActiveFx.value = fxKey;
        renderer.triggerFx(fxKey);
        updateRackInspector();
        recorder.logEvent(`fx.${fxKey}`, 'trigger');
      } else if (e.code === 'KeyO') {
        toggleOrchDrawer();
      } else if (e.code === 'KeyP') {
        btnSeqPlay.click();
      } else if (e.code === 'BracketLeft') {
        togglePanel(panelLeft);
      } else if (e.code === 'BracketRight') {
        togglePanel(panelRight);
      } else if (e.code === 'Backslash') {
        togglePanel(panelBottom);
      } else if (e.code === 'KeyH') {
        toggleWallpaperMode();
      } else if (e.code === 'Space') {
        e.preventDefault();
        renderer.triggerGlitchBurst();
        recorder.logEvent('mosh', 'burst');
      } else if (e.code === 'KeyF') {
        document.getElementById('btn-fullscreen').click();
      } else if (e.code === 'KeyV') {
        if (btnToggleAutoVJ) btnToggleAutoVJ.click();
      }
    });

    // --- Embed mode: options + postMessage channel (la.playa visualizer) ---
    // URL params (bookmarkable) and the postMessage `set` command share
    // one applier, so the two channels can never drift apart. Every key
    // is validated/clamped; unknown keys are ignored.
    const EMBED_FX_KEYS = ['chroma', 'scanlines', 'jpeg', 'dither', 'pixelsort', 'ascii', 'vhs', 'crt', 'bitcrush', 'slitscan', 'blur', 'channelsmear', 'chromadrift', 'edges', 'ghostascii', 'grayscale', 'invert', 'lcd', 'mirror', 'moire', 'noise', 'pixelate', 'rotate', 'rowecho', 'scan', 'sinewarp', 'blockdisplace', 'bitplane'];
    const EMBED_SCENES = ['cyberpunk', 'vhs_ghost', 'glitchstorm', 'canibus_flow'];
    const EMBED_MOUSE_MODES = ['smear', 'xray', 'ripple', 'off', 'brush-ascii', 'brush-chroma', 'brush-scanlines', 'brush-jpeg', 'brush-dither', 'brush-pixelsort', 'brush-vhs', 'brush-crt', 'brush-bitcrush', 'brush-slitscan'];
    const clampEmbedNum = (v, lo, hi, fallback) => {
      const n = parseFloat(v);
      return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fallback;
    };
    const embedFlagOn = (v) => v !== '0' && v !== 'false' && v !== false;

    function applyEmbedOptions(opts) {
      if (!opts || typeof opts !== 'object') return;
      if (opts.gain !== undefined || opts.sensitivity !== undefined) {
        syncAudioGain(clampEmbedNum(opts.gain !== undefined ? opts.gain : opts.sensitivity, 0.05, 2.5, 0.6));
      }
      if (opts.reactivity !== undefined) {
        director.setReactivity(opts.reactivity);
      }
      if (opts.reactivityDef !== undefined) {
        // Runtime custom-mode registration: { id, label?, bass?, mid?,
        // treble?, smooth?, beatFx?, beatZoom?, genDamp? }. Numbers are clamped to
        // sane ranges; a bad def is ignored, never throws.
        const def = opts.reactivityDef;
        if (def && typeof def === 'object' && typeof def.id === 'string') {
          const id = def.id.trim().toLowerCase();
          if (/^[a-z0-9][a-z0-9_-]{0,31}$/.test(id)) {
            CUSTOM_REACTIVITY_MODES[id] = {
              label: typeof def.label === 'string' && def.label.trim() ? def.label.trim().slice(0, 40) : id,
              bass: clampEmbedNum(def.bass, 0, 1.5, 1.0),
              mid: clampEmbedNum(def.mid, 0, 1.5, 0.6),
              treble: clampEmbedNum(def.treble, 0, 1.5, 0.6),
              smooth: clampEmbedNum(def.smooth, 0, 0.95, 0.0),
              beatFx: def.beatFx !== false,
              beatZoom: clampEmbedNum(def.beatZoom, 0, 1.5, 0.0),
              genDamp: clampEmbedNum(def.genDamp, 0, 1, 0.0),
            };
          }
        }
      }
      if (opts.mosh !== undefined) {
        director.moshAmount = clampEmbedNum(opts.mosh, 0, 1, 0.2);
        const slider = document.getElementById('param-mosh');
        const valSpan = document.getElementById('param-mosh-val');
        if (slider) slider.value = director.moshAmount;
        if (valSpan) valSpan.textContent = `${Math.round(director.moshAmount * 100)}%`;
      }
      if (opts.speed !== undefined) {
        director.speed = clampEmbedNum(opts.speed, 0.1, 3, 1.0);
      }
      if (opts.lfo !== undefined) {
        const on = embedFlagOn(opts.lfo);
        lfo.enabled = on;
        const chk = document.getElementById('check-lfo');
        if (chk) chk.checked = on;
      }
      if (opts.mouse !== undefined) {
        setMouseMode(EMBED_MOUSE_MODES.includes(opts.mouse) ? opts.mouse : 'off');
      }
      if (opts.fx !== undefined) {
        const raw = String(opts.fx).trim().toLowerCase();
        if (raw === 'all') {
          director.fxKeys = EMBED_FX_KEYS.slice();
        } else {
          const wanted = raw.split(',').map(s => s.trim()).filter(k => EMBED_FX_KEYS.includes(k));
          if (wanted.length) director.fxKeys = wanted;
        }
      }
      if (opts.scene !== undefined && EMBED_SCENES.includes(opts.scene)) {
        const presetKey = opts.scene;
        dslEditor.value = SCENE_PRESETS[presetKey];
        updateLineNumbers();
        sequencer.parseDSL(dslEditor.value);
        sequencer.reset();
        sequencer.play();
      }
      // Mode last: a scene load above is moot once generative composes.
      if (opts.vjmode !== undefined && ['loop', 'playlist', 'generative'].includes(opts.vjmode)) {
        playlistVJ.setMode(opts.vjmode);
      } else if (opts.autovj !== undefined) {
        playlistVJ.setMode(embedFlagOn(opts.autovj) ? 'generative' : 'loop');
      }
      // The engine's own picker follows any mode change that arrived
      // from outside (?reactivity=, postMessage `set`, a new custom
      // mode) — same rule as the gain sliders above.
      syncReactivitySelect();
    }

    function postVizEvent(event, extra) {
      try {
        window.parent.postMessage(Object.assign({ type: '343-viz', event }, extra || {}), '*');
      } catch (err) { /* embedder gone — visuals continue standalone */ }
    }

    if (isEmbed) {
      // Embed defaults: mouse off, auto-vj on. URL params override.
      setMouseMode('off');
      const urlOpts = {};
      const takeParam = (key, name) => {
        const v = urlParams.get(name || key);
        if (v !== null && urlOpts[key] === undefined) urlOpts[key] = v;
      };
      takeParam('gain');
      takeParam('gain', 'sensitivity'); // alias — gain wins if both given
      takeParam('reactivity');
      takeParam('mosh');
      takeParam('speed');
      takeParam('lfo');
      takeParam('mouse');
      takeParam('fx');
      takeParam('scene');
      takeParam('vjmode');
      takeParam('autovj');
      applyEmbedOptions(urlOpts);
      if (urlOpts.vjmode === undefined && urlOpts.autovj === undefined) {
        playlistVJ.setMode('generative');
      }
      if (urlParams.get('images') && urlParams.get('images') !== '343') {
        console.warn('[Embed] images=' + urlParams.get('images') + ' is not supported in v1; using the bundled manifest.');
      }

      // Embedder → iframe channel. Origin-checked: la.playa runs on
      // tunes.casuconsulto.click (production) or *.vercel.app (previews);
      // same-origin messages are allowed too. Anything else is ignored.
      window.addEventListener('message', (event) => {
        const origin = event.origin || '';
        const okOrigin = origin === window.location.origin
          || origin.endsWith('.casuconsulto.click')
          || origin.endsWith('.vercel.app');
        if (!okOrigin) return;
        const msg = event.data;
        if (!msg || msg.type !== '343-viz') return;
        if (msg.cmd === 'audio') {
          let bins = null;
          if (msg.data instanceof ArrayBuffer) bins = new Uint8Array(msg.data);
          else if (msg.data instanceof Uint8Array) bins = msg.data;
          else if (Array.isArray(msg.data)) bins = Uint8Array.from(msg.data);
          if (bins) audio.feedExternal(bins);
        } else if (msg.cmd === 'set') {
          applyEmbedOptions(msg);
        } else if (msg.cmd === 'burst') {
          renderer.triggerGlitchBurst();
        } else if (msg.cmd === 'pause' || msg.cmd === 'resume') {
          // No-op by design: the embedder stops feeding audio frames on
          // pause, and AudioEngine.update() decays the bands to zero
          // within 1.5s, so the scene relaxes to its generative state
          // instead of freezing mid-distortion. (A vizPaused flag used
          // to hold the frame here; removed 2026-12-10 with the
          // reactivity modes.)
        }
      });
    }

    let lastFrameTime = performance.now();
    function loop() {
      const now = performance.now();
      const dt = (now - lastFrameTime) * 0.001;
      lastFrameTime = now;

      // Update sequencer and Auto-VJ clocks
      sequencer.tick(dt);
      playlistVJ.update(dt);

      director.tick();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    if (isEmbed) {
      postVizEvent('ready', {
        fx: EMBED_FX_KEYS.slice(),
        scenes: EMBED_SCENES.slice(),
        reactivity: Object.keys(REACTIVITY_MODES).map((id) => ({ id, label: REACTIVITY_MODES[id].label })),
      });
    }
    // Lively Wallpaper Native Property Integration
    window.livelyPropertyListener = function (name, val) {
      if (name === 'moshAmount') {
        const v = val * 0.01;
        const slider = document.getElementById('param-mosh');
        const valSpan = document.getElementById('param-mosh-val');
        if (slider) slider.value = v;
        if (valSpan) valSpan.textContent = `${Math.round(val)}%`;
        director.moshAmount = v;
      } else if (name === 'lfoEnabled') {
        const chk = document.getElementById('check-lfo');
        if (chk) chk.checked = val;
        lfo.enabled = val;
      } else if (name === 'audioGain') {
        const g = val * 0.1;
        audio.gain = g;
        const slider = document.getElementById('param-audio-gain');
        const valSpan = document.getElementById('param-audio-gain-val');
        if (slider) slider.value = g;
        if (valSpan) valSpan.textContent = `${g.toFixed(1)}x`;
      } else if (name === 'playbackMode') {
        playlistVJ.setMode(val);
      } else if (name === 'wallpaperMode') {
        if (val) document.body.classList.add('wallpaper-mode');
        else document.body.classList.remove('wallpaper-mode');
      }
    };
  }

  // In embed mode a failed boot is reported to the embedder so it can
  // fall back (hide the viz layer); in studio mode the failure surfaces
  // exactly as before (unhandled rejection).
  window.addEventListener('DOMContentLoaded', () => {
    bootstrap().catch((err) => {
      if (new URLSearchParams(window.location.search).get('embed') === '1'
        || document.body.classList.contains('embed-mode')) {
        try {
          window.parent.postMessage({ type: '343-viz', event: 'error', message: String((err && err.message) || err) }, '*');
        } catch (e) { /* no embedder */ }
      } else {
        throw err;
      }
    });
  });
})();
