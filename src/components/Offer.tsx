import { content } from '../content'
import { AccentText } from './AccentText'

function CheckIcon() {
  return (
    <svg
      className="check-list__icon"
      viewBox="0 0 20 20"
      width="20"
      height="20"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="9" stroke="currentColor" strokeOpacity=".4" />
      <path
        d="m6 10.4 2.7 2.7L14 7.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Offer() {
  const { offer, ui } = content

  return (
    <section id="offer" className="section" aria-labelledby="offer-title">
      <header className="section__header">
        <p className="label section__num" data-reveal="subtitle">
          04
        </p>
        <h2 id="offer-title" className="section__title" data-reveal="heading">
          <AccentText text={offer.heading} accent={ui.headings.offer.accent} />
        </h2>
      </header>

      <div className="offer">
        <div className="offer__intro" data-reveal="subtitle">
          {offer.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <ul className="card check-list" data-reveal="card">
          {offer.checks.map((check) => (
            <li key={check}>
              <CheckIcon />
              <span>{check}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
