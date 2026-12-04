import { content, getContactLinks } from '../content'
import { AccentText } from './AccentText'
import { Stage } from './Stage'

const currentYear = new Date().getFullYear()

export function Contact() {
  const { ui, name, city } = content
  const { direct, profiles } = getContactLinks()
  const links = [...direct, ...profiles]

  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <header className="section__header" data-reveal>
        <p className="label section__num">05</p>
        <h2 id="contact-title" className="section__title">
          <AccentText
            text={ui.headings.contact.text ?? ''}
            accent={ui.headings.contact.accent}
          />
        </h2>
      </header>

      <div className="contact-layout">
        <div className="contact-layout__copy">
          <p className="contact__intro" data-reveal>
            {ui.contact.intro}
          </p>

          <ul className="button-row" data-reveal>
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

        {/* The small version of the 3D object settles here at the end. */}
        <Stage name="contact" variant="solid" />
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
