# Build prompt: portfolio site (tier: SHOWCASE)

Read CLAUDE.md and content.json first. State the tier, write a short plan, and wait for my approval before building.

## Goal
A personal portfolio for Muhammad Habib Ashfaq, a software engineering student in Islamabad who also offers small-business websites. It must prove he can build, and make a visitor want to message him.

## Stack
SHOWCASE tier as defined in CLAUDE.md: Vite + React + TypeScript, React Three Fiber with drei, GSAP ScrollTrigger for the scroll story, Motion for small UI transitions, plain CSS with `tokens.css`. No other animation libraries and no UI kit.

## Look and feel
Dark teal-black stage, faint column grid, one teal accent (#4FD1C5), a fixed numbered side index (01-05), glass-style cards that glow on hover. Bricolage Grotesque for headings, Instrument Serif italic for one or two accent words per heading, IBM Plex Sans for body, IBM Plex Mono for labels. Mood: modern developer portfolio. Do not copy any specific template.

## 3D object
One abstract icosahedron in the hero, in the accent color. It starts as a wireframe (a blueprint) and fills in to a solid as the visitor scrolls through Work (an idea turning into something shipped). It rotates slowly, leans toward the pointer a little on desktop, and settles into a small version beside the Contact section at the end. Procedural geometry, no external model needed. Lazy-load after first paint.

## Scroll story
Normal scrolling. No pinned sections on phones. On desktop, at most one pinned beat (the wireframe-to-solid change), and it must release cleanly.
1. Intro: name, one-line pitch, buttons.
2. Work: four project cards that reveal in sequence, plus the two "earlier work" notes.
3. Skills: three groups.
4. Websites for small businesses: short offer and four checks.
5. Contact: GitHub, LinkedIn, and WhatsApp/email when set.
Reveals start from a visible resting state. Never leave content at opacity 0 waiting for an observer.

## Performance
Follow the budget in CLAUDE.md. If the 3D object breaks the budget on a throttled mobile run, reduce detail (fewer segments, lower pixel ratio, no pointer lean) before removing it. If it still fails, ship the static poster on mobile.

## Accessibility and fallbacks
Reduced motion: static layout and a static poster in place of the canvas. No WebGL: same poster. Keyboard-reachable side index with visible focus.

## Deliverables
Repo, a Vercel preview URL, a README on how to edit `content.json`, and a one-page report: Lighthouse scores, bundle sizes, screenshots at 375/768/1024/1440, known issues.

## Never
Fake testimonials, invented numbers, tracking, autoplay audio, scroll-jacking, or hiding content behind animation.
