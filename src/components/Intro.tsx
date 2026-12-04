import { content, getContactLinks } from '../content'
import { HeroPoster } from './Poster'

/** Splits the name into two lines at the accent word: "Muhammad" / "Habib Ashfaq". */
function nameLines(name: string, accent: string) {
  const words = name.split(/\s+/)
  const at = words.indexOf(accent)
  if (at <= 0) return { first: '', accentWord: at === 0 ? accent : '', rest: at === 0 ? words.slice(1).join(' ') : name }
  return { first: words.slice(0, at).join(' '), accentWord: accent, rest: words.slice(at + 1).join(' ') }
}

export function Intro() {
  const { name, shortName, pitch, status, city, education, ui } = content
  const { direct, profiles } = getContactLinks()
  const github = profiles.find((link) => link.key === 'github')
  const { first, accentWord, rest } = nameLines(name, shortName.split(' ')[0])

  return (
    <section id="intro" className="section intro" aria-labelledby="intro-title">
      {/* The kinetic 3D name and shapes render into this slot once loaded. */}
      <div className="hero-canvas" data-slot="hero" aria-hidden="true" />
      <HeroPoster />

      <div className="intro__copy">
        <p className="status-pill">
          <span className="status-pill__dot" aria-hidden="true" />
          {status}
        </p>

        <p className="label intro__greeting">{ui.intro.greeting}</p>

        {/* The real, selectable name. It sets the layout and is what search
            engines and screen readers read. When the 3D name is on screen it
            is made transparent, never removed. */}
        <h1 id="intro-title" className="intro__name">
          {first && <span className="name-line">{first} </span>}
          <span className="name-line">
            {accentWord && <em className="accent-word">{accentWord}</em>}
            {rest && ` ${rest}`}
          </span>
        </h1>

        <p className="intro__pitch">{pitch}</p>

        <div className="button-row">
          <a className="button button--primary" href="#work">
            {ui.intro.seeWork}
          </a>
          {direct.map((link) => (
            <a
              key={link.key}
              className="button button--secondary"
              href={link.href}
              {...(link.external
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
            >
              {link.label}
            </a>
          ))}
          {github && (
            <a
              className="button button--secondary"
              href={github.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {ui.intro.github}
            </a>
          )}
        </div>

        <p className="label intro__meta">
          {city}
          <span aria-hidden="true"> / </span>
          <span className="sr-only">, </span>
          {education}
        </p>
      </div>
    </section>
  )
}
