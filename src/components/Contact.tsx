import { content, getContactLinks } from '../content'
import { AccentText } from './AccentText'

const currentYear = new Date().getFullYear()

export function Contact() {
  const { ui, name, shortName, city } = content
  const { direct, profiles } = getContactLinks()
  const links = [...direct, ...profiles]

  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <header className="section__header">
        <p className="label section__num" data-reveal="subtitle">
          05
        </p>
        <h2 id="contact-title" className="section__title" data-reveal="heading">
          <AccentText
            text={ui.headings.contact.text ?? ''}
            accent={ui.headings.contact.accent}
          />
        </h2>
      </header>

      <div className="contact-layout">
        <div className="contact-layout__copy">
          <p className="contact__intro" data-reveal="subtitle">
            {ui.contact.intro}
          </p>

          <ul className="button-row" data-reveal="card">
            {links.map((link, i) => (
              <li key={link.key}>
                <a
                  className={`button ${i === 0 ? 'button--primary' : 'button--secondary'}`}
                  href={link.href}
                  {...(link.external
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Closing beat: the name returns as a small floating mark. The text
            is a visual repeat only, so it is hidden from screen readers. */}
        <div className="mark">
          <p className="name-mark" aria-hidden="true">
            <AccentText text={shortName} accent={shortName.split(' ')[0]} />
          </p>
          <div className="mark-canvas" data-slot="mark" aria-hidden="true" />
        </div>
      </div>

      <footer className="footer">
        <p className="label">
          © {currentYear} {name}
          <span aria-hidden="true"> / </span>
          <span className="sr-only">, </span>
          {city}
        </p>
      </footer>
    </section>
  )
}
