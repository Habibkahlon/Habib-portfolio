import { content } from '../content'
import { AccentText } from './AccentText'

export function Work() {
  const { projects, earlier, ui } = content

  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <header className="section__header">
        <p className="label section__num" data-reveal="subtitle">
          02
        </p>
        <h2 id="work-title" className="section__title" data-reveal="heading">
          <AccentText
            text={ui.headings.work.text ?? ''}
            accent={ui.headings.work.accent}
          />
        </h2>
      </header>

      <ul className="project-grid">
        {projects.map((project) => (
          <li key={project.title}>
            <article className="card project" data-reveal="card">
              <div className="project__top">
                <p className="label">{project.when}</p>
                <ul className="tag-list" aria-label="Technologies">
                  {project.tags.map((tag) => (
                    <li key={tag} className="tag">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
              <h3 className="project__title">{project.title}</h3>
              <p className="project__summary">{project.summary}</p>
              <p className="project__fact">{project.fact}</p>
              {project.link?.trim() && (
                <a
                  className="project__link"
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {ui.projectLink}
                  <span className="sr-only">: {project.title} (opens in a new tab)</span>
                  <span aria-hidden="true"> ↗</span>
                </a>
              )}
            </article>
          </li>
        ))}
      </ul>

      <div className="earlier" data-reveal="card">
        <h3 className="earlier__title">{ui.headings.earlier.text}</h3>
        <ul className="earlier__list">
          {earlier.map((item) => (
            <li key={item.title} className="earlier__item">
              <p className="earlier__name">{item.title}</p>
              <p className="earlier__summary">{item.summary}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
