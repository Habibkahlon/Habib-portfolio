# Verification report — branch `v2-kinetic`

Measured on this machine, production build (`vite preview`), Lighthouse 13 mobile preset
(simulated 4× CPU, throttled 4G), Chrome 158. Raw run summaries: `report/lighthouse-summary.json`.
Targets (CLAUDE.md): Performance ≥ 90, LCP < 2.5 s, CLS < 0.05, TBT < 200 ms.

## Lighthouse (mobile)

| Build | Runs | Performance | LCP | CLS | TBT |
|---|---|---|---|---|---|
| **v2 final, default** (3D starts 2.5 s after load) | 5 | 90 / 100 / 96 / 99 / 98 (median **98**) | ~0.76 s | ~0.004 | 422 / 92 / 234 / 135 / 171 ms (median **171**) |
| v2 final, `?3d=now` (3D starts immediately) | earlier build, 3 | 75–77 | ~0.76 s | ~0.004 | 1118–1298 ms |
| v2, `?3d=off` (poster only) | 3 | 98–100 | ~0.76 s | ~0.005 | 74–174 ms |
| v1-safe (icosahedron, main branch) | 5 | 82 / 84 / 84 / 85 / 87 (median **84**) | ~0.76 s | ~0.004 | 521–741 ms (median **643**) |

Per target for v2 default: Performance **pass** (5/5), LCP **pass**, CLS **pass**,
TBT **median passes but not reliably**: 3 of 5 runs under 200 ms; 2 (234, 422 ms) over.

**Important caveat.** The default run passes largely because Lighthouse stops measuring
before the 3D loads (it starts 2.5 s after load, by design). When the 3D does start, it is
heavy: `?3d=now` scores 75–77 with TBT above 1 s. A separate CPU-throttled trace
(Playwright, 375×667, software WebGL) put the 3D start-up at ~930 ms blocking time at 4×
and ~2.7 s at 6×, with a longest single task of 350 ms at 4×. Deferral hides this from the lab score; it does not remove
it. On a mid-range phone the user will feel a short stall about 2.5 s after load, unless the device falls back to the poster.

## Bundle sizes (production, gzip)

| Asset | Raw | Gzip |
|---|---|---|
| Main JS (React + app) | 239 KB | **75.6 KB** |
| GSAP + ScrollTrigger (lazy, after idle) | 113 KB | 45.1 KB |
| CSS | 13.7 KB | 3.6 KB |
| 3D chunk `Scenes` (three + R3F + drei + troika, lazy) | 1,043 KB | **287.6 KB** |
| Fonts (5 woff2 + 2 woff for 3D text) | 171 KB | n/a |

Initial JS before the 3D chunk: ~76 KB main (121 KB with GSAP), under the 250 KB budget.
Total transfer with 3D: ~572 KB JS + fonts; v1-safe was ~483 KB.

## Screenshots (375 / 768 / 1024 / 1440)

Hero (3D on) and full page: `report/screens/hero-{375,768,1024,1440}.png`,
`report/screens/full-{375,768,1024,1440}.png`. Captured with software WebGL.

Checks at each width: no horizontal scroll (a 2 px overflow at 768 px, caused by the
contact mark canvas, was found and fixed); smallest text 12 px; 3D and contact mark both
reached the "on" state.

## What changed vs v1

Kinetic name (real HTML `<h1>` mirrored by per-letter 3D text), drifting wireframe/glass
shapes, shared reveal rules (heading flip, card pop, subtitle slide), contact mark, sticky
Work column and icosahedron removed. Kept: `content.json` layer, top nav, poster fallback,
reduced motion, 55 % minimum opacity, no scroll-jacking.

## Known issues and omissions

- **Light palette not built** (your decision: dark only for now).
- TBT is borderline in the default lab run and poor if the 3D is included (see caveat).
- The 3D chunk is 288 KB gzip because R3F brings in all of three. A leaner build with
  vanilla three + troika would be smaller; not done.
- Tested on software WebGL only. No real phone was tested, so the weak-device heuristic
  and frame-time guard are unproven on hardware.
- On a 375 px phone the lower wireframe torus can overlap the last line of the meta text.
- `npm run lint` has one warning (`CameraRig.tsx`, `camera.near` assignment).
- R3F logs a `THREE.Clock` deprecation warning.
- No Open Graph image; `site.url` (canonical, `og:url`) is unset until the domain is known.
- `email` and `whatsapp` are empty, so those buttons are hidden.
- `npm audit` reports moderate findings in the `@gltf-transform/cli` dev tool (not shipped).
- Not deployed.
