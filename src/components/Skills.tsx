import { content } from '../content'
import { AccentText } from './AccentText'

export function Skills() {
  const { skills, ui } = content

  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <header className="section__header" data-reveal>
        <p className="label section__num">03</p>
        <h2 id="skills-title" className="section__title">
          <AccentText
            text={ui.headings.skills.text ?? ''}
            accent={ui.headings.skills.accent}
          />
        </h2>
      </header>

      <div className="skill-grid">
        {Object.entries(skills).map(([group, items]) => (
          <div key={group} className="card skill-group" data-reveal>
            <h3 className="label skill-group__title">{group}</h3>
            <ul className="skill-group__list">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
