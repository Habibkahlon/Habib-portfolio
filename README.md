# Muhammad Habib Ashfaq — portfolio

A one-page portfolio: Vite + React 19 + TypeScript, GSAP ScrollTrigger reveals, and a
React Three Fiber hero where the name is real 3D text. Dark theme only.

Every word on the page comes from [`content.json`](content.json). You should not need to
touch a component to change copy, projects, skills or links.

## Run it

```powershell
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve dist/ at http://localhost:4173
npm run lint
```

## Editing `content.json`

| Key | What it controls |
|---|---|
| `tier` | Project tier (`SHOWCASE`). Leave as is. |
| `name`, `shortName`, `city`, `pitch`, `status`, `education` | Hero copy. `name` is also the 3D name and the contact mark. The first word is set on line 1; "Habib" is the italic accent word. |
| `contact.github`, `contact.linkedin` | Profile links (shown in the hero and contact section). |
| `contact.email`, `contact.whatsapp` | **Empty on purpose.** The email and WhatsApp buttons stay hidden until you fill these in. Email: `you@example.com`. WhatsApp: a number with country code (`923001234567`) or a full `https://wa.me/...` link. |
| `projects[]` | Work cards: `title`, `when`, `tags[]`, `summary`, `fact`. |
| `earlier[]` | Smaller earlier projects: `title`, `summary`. |
| `skills.Languages / Tools / Foundations` | Lists of skill chips. Rename a group or add one and it renders. |
| `offer` | The "Websites" section: `heading`, `intro[]` (paragraphs), `checks[]` (bullets). |
| `site.title`, `site.description` | `<title>`, meta description and Open Graph tags. |
| `site.url` | **Empty for now.** Set it to the final address (for example `https://habib.dev/`) and the canonical link and `og:url` appear automatically. |
| `ui.nav` | Nav labels. The `id` values must match the section ids. |
| `ui.intro`, `ui.headings`, `ui.contact` | Button labels, section headings (`text` plus an italic `accent` word) and the contact intro line. |

Rules: do not invent projects, metrics or testimonials. Add a project by adding an
object to `projects`; nothing else needs to change.

Colours, fonts and spacing live in `src/styles/tokens.css`. No raw hex values elsewhere.

## How the 3D works (and how to test the fallbacks)

- The `<h1>` is real HTML text and is always present (SEO, screen readers, no-JS).
- The 3D name is a canvas behind it, built from per-letter SDF text that mirrors the
  measured position of each HTML letter. When the letters have landed, the HTML copy turns
  transparent (it is never removed).
- The 3D starts about 2.5 s after the page has loaded and the browser is idle. The page is
  fully usable before that.
- A static SVG poster replaces the 3D for: `prefers-reduced-motion`, no WebGL, devices
  reporting ≤ 2 GB memory or ≤ 2 cores, phones reporting ≤ 4 GB, and any device that
  measures slow frames after start (median frame time over 40 ms).

Test flags (add to the URL):

| Flag | Effect |
|---|---|
| `?3d=off` | Force the static poster. |
| `?3d=now` | Start the 3D immediately and skip the weak-device and frame-time checks. |
| `?3d=force` | Skip the weak-device and frame-time checks, normal start delay. |

## Scroll reveals

One shared rule set in `src/motion/reveals.ts`. Mark an element with
`data-reveal="heading"` (flips in with rotateX), `"card"` (pops up with a slight
overshoot) or `"subtitle"` (slides down). Content rests at 55 % opacity at minimum, never
hidden, and nothing is animated for reduced-motion users. There is no scroll-jacking.

## Reports

`REPORT.md` has the Lighthouse scores, bundle sizes, screenshots at 375 / 768 / 1024 / 1440
and the known issues. Screenshots are in `report/screens/`.

## Deploying

Not done yet. `npm run build` produces a static `dist/` that any static host serves.
