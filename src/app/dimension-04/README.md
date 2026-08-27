# DIMENSION 04

An experimental, front-end-only web experience at `/dimension-04`. No
database, no auth, no backend — it's a standalone route inside this Next.js
app, explicitly excluded from the CRM's auth middleware (see `src/proxy.ts`)
so it stays reachable without a Supabase session.

## 1. The concept

The experience treats time as a navigable spatial dimension instead of a
passive backdrop. Scrolling doesn't move you down a page — it moves you
along a single continuous timeline, `T`, from `-10` to `+10`, through eight
scenes that dissolve into one another rather than "changing pages": an
intro, a 4D tesseract, a worldline, a block-universe view, an approach to a
black hole, an event-horizon crossing, a field of "temporal windows," and a
white-out ending.

Two dimensions are exposed directly in the interface:

- **T** — position on the timeline (scroll/wheel/arrows/swipe).
- **W** — the tesseract's 4th spatial axis (drag the on-screen fader).

The HUD, captions, and README all try to be explicit about what's real
physics/math and what's artistic license — see [§10](#10-what-is-and-isnt-physics)
and the header comments in `src/lib/physics/spacetime.ts` and
`src/lib/physics/tesseract.ts`.

Every scene also carries a real, correctly-hedged explanation, not just an
evocative caption: a short line always on screen, a "Learn more" drawer with
the full version, and a **GUIDE** button (bottom-left, once you've entered)
that opens the whole thing at once — including the one clarification most
"fourth dimension" content glosses over: a literal fourth *spatial*
dimension (the tesseract) and time as *relativity's* fourth dimension are
two different, non-interchangeable ideas, and this site deliberately keeps
them apart. All of that content lives in `src/lib/explanations.ts`, tagged
the same way as the physics functions — mathematical fact, confirmed
physics, open interpretation, or artistic visualization — so the confidence
of a claim is never left ambiguous.

## 2. Running it

From the repo root:

```bash
npm install
npm run dev
```

Open `http://localhost:3000/dimension-04`. No environment variables are
required for this route — it doesn't touch Supabase or any other backend
service, even though the rest of the repo does.

`npm run build && npm run start` for a production build.

## 3. How the timeline drives everything

`src/lib/scenes.ts` defines `SCENES`: an ordered list of
`{ id, label, start, end }` ranges over `progress` (`0..1`). `T` is a
straight `lerp` of `progress` across `[-10, 10]` (`progressToT`).
`sceneWeight(progress, scene, fade)` returns how "in" a given scene the
current progress is (0 outside its range, 1 at its center, eased across a
`fade` margin at both edges) — every scene component reads this each frame
to fade its own opacity in and out, which is what makes scene transitions
read as one continuous dissolve instead of a page change.

`src/hooks/useTemporalNavigation.ts` is the input layer: it drives a
[Lenis](https://github.com/darkroomengineering/lenis) instance over a tall
offscreen scroll container (`SCROLL_LENGTH_VH` in
`src/components/experience/Experience.tsx`, currently `900` = 9 screens of
scroll) and reports `progress` on every Lenis `scroll` event into
`useExperienceStore`. On top of that:

- **SPACE** calls `lenis.stop()`/`start()` — time genuinely freezes (camera
  parallax, which is driven by pointer position, keeps working).
- **SHIFT + wheel** is intercepted in the capture phase before Lenis sees
  it and applied as a much smaller manual `scrollTo` delta, for fine
  positioning.
- **Arrow ↑/↓** nudge `scrollTo` by a fixed step.
- Touch: normal swipe *is* the scroll (Lenis smooths touch natively);
  horizontal drag and pinch are handled separately in
  `src/hooks/usePointerInteraction.ts` for look-around parallax and zoom.

### Changing the temporal speed / scroll length

Edit `SCROLL_LENGTH_VH` in `Experience.tsx` — larger means more physical
scroll distance per unit of `T` (slower, more precise navigation); smaller
is faster/coarser. To change where each scene sits along the timeline
(e.g. give the black hole more room), edit the `start`/`end` values in
`SCENES` (`src/lib/scenes.ts`) — they just need to stay ordered and inside
`[0, 1]`.

## 4. Modifying scenes

Each scene is a self-contained component that:

1. Looks up its own `SCENES` entry.
2. Computes `sceneWeight(progress, scene)` every frame in `useFrame`.
3. Damps an internal opacity ref toward that weight (`damp()` from
   `lib/physics/spacetime.ts` — frame-rate-independent exponential
   smoothing) and writes it onto its materials.

| Scene | Component | File |
|---|---|---|
| `intro` | text-only, no 3D | `components/experience/IntroGate.tsx` |
| `tesseract` | 4D hypercube | `components/tesseract/Tesseract.tsx` |
| `worldline` | traveling sphere + trail | `components/timeline/Worldline.tsx` |
| `block` | block-universe field | `components/timeline/BlockUniverse.tsx` |
| `approach` / `horizon` | black hole + horizon lines | `components/blackhole/BlackHole.tsx`, `components/spacetime/HorizonLines.tsx` |
| `windows` | temporal windows ring | `components/timeline/TemporalWindows.tsx` |
| `end` | white-out, DOM overlay | `components/experience/EndingOverlay.tsx` |

To add a new scene: add an entry to `SCENES`, shrink its neighbors' ranges
to make room, build a component following the pattern above, and mount it
in `Experience.tsx` inside the `<Canvas>` (or as a DOM overlay sibling, like
`EndingOverlay`, if it's not a 3D scene).

Camera framing per scene lives separately, in `src/lib/cameraPath.ts`
(`CAMERA_TARGETS`) — a hand-placed `{ pos, fov }` per scene id, blended by
the same `sceneWeight` logic so the camera drifts continuously between
whatever scenes are currently active. Add a target there for any new scene.

## 5. The tesseract

`src/lib/physics/tesseract.ts` has the actual math: the 16 vertices of a
4-cube, its 32 edges (any two vertices differing in exactly one coordinate),
4D rotation in a chosen plane (`rotate4D`), and a perspective projection
from 4D to 3D (`project4Dto3D`) that generalizes ordinary 3D→2D perspective
projection by dividing by distance-from-eye along the 4th axis.

`components/tesseract/Tesseract.tsx` animates three rotation planes
(XW/YW/ZW) continuously over time so the shape never sits still like a
plain wireframe cube-in-cube, plus a 4th (XY) plane driven by mouse/touch
drag so you can spin the projection by hand. The **W** control
(`components/hud/WControl.tsx`) shifts the projection's eye position along
W — that's what makes the inner "cube" swell and shrink and the structure
seem to reconnect impossibly as you move it.

To change the geometry itself (e.g. project a 5-cube, or a different
4-polytope), the only real work is in `tesseract.ts`: generate a different
vertex/edge set and adjust `rotate4D`'s plane list accordingly.

## 6. The black hole & curvature

`src/lib/physics/spacetime.ts` exports:

- `curvature(x, y, z, mass)` — an inverse-square-ish falloff from a mass,
  clamped so it never blows up; drives the HUD's "SPACETIME CURVATURE"
  reading (`components/hud/HUD.tsx`'s `curvatureAt`).
- `lensFactor(distance, eventHorizonRadius)` — a smoothstep-shaped falloff
  used to bend the position of background "lensed stars" toward a ring
  around the event horizon's silhouette (`components/blackhole/BlackHole.tsx`).
- `timeDilation(distance, eventHorizonRadius)` — the actual Schwarzschild
  `sqrt(1 - rs/r)` expression, currently unused by any visual but available
  for e.g. slowing an animation's local clock near the horizon.

The accretion disk and event-horizon rim are hand-written GLSL in
`src/lib/shaders/accretionDisk.ts` and `eventHorizon.ts`. To retune the
black hole's look: `src/lib/blackholeConfig.ts` holds its world position and
`HORIZON_RADIUS`/`DISK_INNER`/`DISK_OUTER`; the shader files' inline
comments mark which parts are real (Keplerian-style differential rotation —
inner rings spin faster) vs. chosen for looks (the noise-driven turbulence,
the exact color ramp).

To adjust "how curved" a moment reads on the HUD without touching the 3D
scene, edit the `mass` argument passed to `curvature()` in `HUD.tsx`'s
`curvatureAt`.

## 7. Adding new temporal events (block universe / windows)

**Block universe** (`components/timeline/BlockUniverse.tsx`): the field of
faint worldlines is procedurally generated from a seeded PRNG
(`mulberry32`) so it's stable across reloads — bump `CURVE_COUNTS` to
change density per quality tier. The star-lifecycle chain
(`STAR_LIFE` in the same file) is a plain array of
`{ t, size, color, label }` — add or edit entries to add new simultaneous
"events" along that one hero worldline.

**Temporal windows** (`components/timeline/TemporalWindows.tsx`): the `STATES`
array is `{ id, label }` pairs, each rendered by
`src/lib/shaders/temporalWindow.ts`'s single fragment shader (branches on
`uStateId`). Add a new state by appending to `STATES` and adding a new
`else if (state == N)` branch to the shader.

## 8. Adding audio

`src/lib/audio/AudioEngine.ts` is a small Web Audio API wrapper. By default
it's fully procedural (no audio files ship with the project) — two detuned
low oscillators through a slow lowpass filter plus a procedurally generated
"hall" impulse response for the convolution reverb, so there's atmosphere
even with zero external assets. It exposes:

- `start()` — must be called from a user gesture; wired to fire once the
  intro's "Move." interaction happens (`hasEntered` becomes true), from
  `src/hooks/useAudioEngine.ts`.
- `setIntensity(0..1)` — called every store update with
  `smoothstep(0.5, 0.78, progress)`, i.e. it ramps up specifically while
  approaching/crossing the event horizon.
- `crossHorizon()` — a one-shot timbral shift fired the first time
  `progress >= 0.7`.
- `loadBed(url, fadeSeconds)` — **the extension point.** Drop a real
  ambient bed at e.g. `/public/audio/deep-field.mp3` and call
  `engine.loadBed("/audio/deep-field.mp3")` (from `useAudioEngine.ts`, after
  `engine.start()`); it decodes and crossfades a looping buffer source in
  underneath the procedural drone with no other changes needed.

The mute toggle in the HUD (`components/hud/QualityMenu.tsx`) calls
`AudioEngine.setMuted`.

## 9. Shaders

All shaders are plain GLSL strings (no `.glsl` build step) under
`src/lib/shaders/`:

- `accretionDisk.ts` — the black hole's disk.
- `eventHorizon.ts` — the horizon's Fresnel rim.
- `temporalWindow.ts` — the six "room state" patterns in the windows scene.

Each file's top comment states which parts are physically motivated vs.
chosen for the visual. To add a new shader-driven object, follow the same
pattern: export `xVertex`/`xFragment` strings, pass them to a Three.js
`<shaderMaterial>` with a `uniforms` object, and mutate `uniforms.x.value`
imperatively inside `useFrame` (never through React state — see §10 in this
doc's "why refs, not state" note below).

## 10. Performance & the three quality tiers

`src/hooks/useDeviceTier.ts` runs once on mount and picks `low` / `medium`
/ `high` from `navigator.hardwareConcurrency` + `deviceMemory`, screen size,
`prefers-reduced-motion`, and — importantly — the WebGL renderer string via
`WEBGL_debug_renderer_info`: software rasterizers (SwiftShader, llvmpipe,
"Microsoft Basic Render") are forced to `low` regardless of reported CPU
core/memory counts, since those numbers mean nothing without a real GPU
behind them. The user can always override via the L/M/H buttons in the HUD
(`components/hud/QualityMenu.tsx`), which sets `qualityIsManual` and
disables further auto-detection.

The tier fans out through the tree as a plain `quality` prop:
particle/curve counts (`StarField`, `BlockUniverse`, `BlackHole`'s lensed
stars), whether `<Trail>`s render on the tesseract, and which post-processing
passes run (`components/scene/PostFX.tsx` — `low` gets Bloom only; `medium`
adds chromatic aberration/noise/vignette; `high` adds depth of field and
4x multisampling).

Other performance choices baked in throughout:

- The 3D experience is loaded via `next/dynamic` with `ssr: false`
  (`src/app/dimension-04/page.tsx`) — zero Three.js/R3F code ships in the
  initial server-rendered HTML.
- Every animated 3D object mutates typed arrays / material uniforms
  directly inside `useFrame` instead of going through React state — this is
  the standard, documented react-three-fiber pattern for anything that
  changes every frame, and it's why `eslint.config.mjs` scopes off the
  React Compiler's `purity`/`immutability`/`refs` rules for
  `src/components/{scene,tesseract,timeline,blackhole,spacetime,experience}`
  and `src/lib/shaders` — those rules assume all state flows through React,
  which would mean re-rendering the whole tree 60 times a second.
- HUD numbers (`components/hud/LiveReadout.tsx`) subscribe to the zustand
  store directly and write `textContent` imperatively, bypassing React
  entirely for the highest-frequency updates on the page.
- `damp()` (frame-rate-independent exponential smoothing) is used
  everywhere instead of a fixed-factor `lerp`, so motion looks the same at
  30fps and 120fps.

## What is and isn't physics

Nothing in this project simulates general relativity. The honest breakdown,
also in the source comments where each function is defined:

- **Real math, just re-purposed:** the 4D tesseract geometry and
  projection (`lib/physics/tesseract.ts`); `damp`/`lerp`/`smoothstep`
  (`lib/physics/spacetime.ts`).
- **Loosely inspired approximations:** `curvature()` (falls off like real
  gravity, isn't solving Einstein's field equations); `lensFactor()`
  (bends things near a silhouette the way lensing does, isn't a geodesic
  integrator); `timeDilation()` (this one actually *is* the real
  Schwarzschild formula, just not applied to anything with real mass/
  distance units); the accretion disk's differential rotation (real
  accretion disks do spin faster on the inside, roughly Keplerian).
- **Pure artistic license:** `spaceTime()`'s displacement field; the block
  universe's worldline shapes; the temporal-window room states; the
  event-horizon-crossing "tunnel of lines"; basically every color ramp and
  noise pattern in the shaders.

The HUD and captions say this explicitly at the two points where it matters
most (`THE BLOCK` and `EVENT HORIZON` disclaimers in
`components/hud/SceneCaption.tsx`) — the intent is for the experience to
feel evocative of relativity, not to misrepresent itself as a simulation of it.
