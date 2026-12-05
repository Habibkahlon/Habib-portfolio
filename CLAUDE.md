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

## Security (applies to every client site, not just this one)
Static first, then headers, then hygiene. The point is to have little to attack and to prove it before handover.

- **Static by default.** Client sites are plain static output (HTML/CSS/JS built by Vite or Astro). No CMS, no WordPress, no server code, no database. Copy lives in `content.json`; changing it means a rebuild and redeploy. If a request needs a server, say so and propose it separately with its own security review.
- **Security headers on every site**, set in `vercel.json` for all routes: `Content-Security-Policy` (start from `default-src 'self'`, no `unsafe-eval`, `frame-ancestors 'none'`, `object-src 'none'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` denying camera, microphone and geolocation, and `Strict-Transport-Security` with a 1 year max-age. Loosen the CSP only for something proven necessary by testing the production build with zero console violations, and write each exception and its reason in `SECURITY.md`. Current exception on this site: `script-src blob:` and `worker-src blob:` for the 3D text worker (troika).
- **No secrets in code or git.** No keys, tokens, passwords or `.env` files committed, and no secrets in client code (anything in the browser bundle is public). Scan the working tree and history before delivery. If a secret is ever committed, rotate it first, then clean up.
- **Forms** go through a form service (for example Formspree or Web3Forms) with a honeypot field or similar spam protection. Form keys that are meant to be public are fine; anything private never goes in client code. No custom form backend on a static site.
- **Dependencies are audited before delivery.** Run `npm audit` and note what is left and whether it ships to visitors (dev-only findings do not ship). Dependabot (`.github/dependabot.yml`, weekly, npm) stays on. Do not add packages without a reason.
- **The client owns the accounts.** The client owns the domain registrar and hosting accounts, with MFA on. We work through delegated access only (team seat or invite), never the client's password. Remove our access at handover or when the retainer ends.
- **Headers are scanned before handover.** Check the live response with `curl -I` and a header scanner (for example securityheaders.com), and record the result.
- **Checklist items that do not apply to a static site**, so do not spend time on them or claim them: cookies and sessions (none are set), SQL injection and any database, CSRF, authentication and authorisation, file uploads, server-side validation. If a feature brings any of these back, it is no longer a static site and the rule above applies.
- Pre-delivery checklist and the incident note live in `SECURITY.md`.

## Never
Fake reviews, stock claims, tracking scripts, autoplay audio, scroll-jacking, content hidden behind an animation, copying a paid template, or committing secrets.

## Tooling to have installed
`three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `motion` (SHOWCASE); `playwright`, `lighthouse`, `sharp` (all tiers); `@gltf-transform/cli` (3D assets).
