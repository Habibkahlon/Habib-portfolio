import { content, getContactLinks } from '../content'
import { AccentText } from './AccentText'
import { Stage } from './Stage'

export function Intro() {
  const { name, shortName, pitch, status, city, education, ui } = content
  const { direct, profiles } = getContactLinks()
  const github = profiles.find((link) => link.key === 'github')
  const accentWord = shortName.split(' ')[0]

  return (
    <section id="intro" className="section intro" aria-labelledby="intro-title">
      <Stage name="hero" variant="wireframe" />

      <div className="intro__copy">
        <p className="status-pill">
          <span className="status-pill__dot" aria-hidden="true" />
          {status}
        </p>

        <p className="label intro__greeting">{ui.intro.greeting}</p>
        <h1 id="intro-title" className="intro__name">
          <AccentText text={name} accent={accentWord} />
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
