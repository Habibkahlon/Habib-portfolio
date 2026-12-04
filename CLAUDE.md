# CLAUDE.md: project rules (read first, every session)

## Tier switch
Every project declares one tier in `content.json` (`"tier"`). The tier decides what you may use. Never exceed it.

| Tier | Typical budget (guideline, PKR) | Stack | Motion | 3D | JS budget (gzip) |
|---|---|---|---|---|---|
| LITE | 20-40k | Plain HTML/CSS/vanilla JS, or Astro with zero client JS | CSS transitions only | No | under 30 KB |
| STANDARD | 40-80k | Astro or Vite | Light GSAP or Motion reveals | No | under 100 KB |
| SHOWCASE | Own portfolio, premium clients | Vite + React + TypeScript + React Three Fiber + drei + GSAP (ScrollTrigger) + Motion | Scroll story | Yes, one object | under 250 KB before the 3D chunk |

If a request needs more than the tier allows, say so and propose the next tier. Do not quietly add weight.

## Source of truth
- All copy, projects, links and contact details live in `content.json`. Never hard-code them in components.
- Never invent projects, clients, testimonials, metrics, awards or years of experience.
- Contact buttons stay hidden until `email` or `whatsapp` is set.
- Do not copy any existing template's layout, text, images or assets. Use references for mood only.

## Design tokens
- Colors, fonts and spacing come from `tokens.css`. No raw hex in components.
- One accent color. A second color may appear only as a status meaning (for example "available").
- Dark and light palettes are defined separately, never by inverting.
- Two typefaces plus one mono. Body text 16-17px, nothing under 12px.

## Performance budget (mobile, mid-range Android, throttled 4G)
- Lighthouse mobile Performance >= 90, LCP < 2.5 s, CLS < 0.05, TBT < 200 ms.
- Images: WebP or AVIF, sized to use, `loading="lazy"` below the fold.
- Fonts: subset, preload, `font-display: swap`.
- 3D (SHOWCASE only): lazy-load after first paint, model under 1 MB (procedural or Draco-compressed glTF), pixel ratio capped at 1.5, pause the render loop when off-screen or the tab is hidden.

## Accessibility and fallbacks
- Respect `prefers-reduced-motion`: static layout, no scroll-jacking, no autoplay motion.
- No WebGL or a weak device: show a static poster instead of the canvas.
- Visible focus states, text contrast >= 4.5:1, semantic headings, alt text.
- Everything meant to be read is visible at rest. Nothing waits on a scroll or click to appear.

## Responsive
Check 375, 768, 1024 and 1440 px. No horizontal scroll at any width.

## SEO and sharing
Title, meta description, Open Graph tags, favicon, canonical, sitemap for multi-page sites.

## Process
1. Read `content.json` and state the tier.
2. Write a short plan and wait for approval.
3. Build in small commits.
4. Run `npm run build`, then Lighthouse (mobile) and Playwright screenshots at the four widths. Fix problems.
5. Report real numbers: scores, bundle sizes, known issues. Do not claim a check passed unless you ran it.
6. Deploy a Vercel preview and give the URL.

## Never
Fake reviews, stock claims, tracking scripts, autoplay audio, scroll-jacking, content hidden behind an animation, copying a paid template, or committing secrets.

## Tooling to have installed
`three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `motion` (SHOWCASE); `playwright`, `lighthouse`, `sharp` (all tiers); `@gltf-transform/cli` (3D assets).
