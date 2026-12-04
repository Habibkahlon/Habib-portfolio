import { useEffect, useState } from 'react'
import { content } from '../content'

const pad = (n: number) => String(n).padStart(2, '0')

export function SideIndex() {
  const { nav } = content.ui
  const [active, setActive] = useState(nav[0]?.id ?? '')

  // Highlights the section nearest the middle of the viewport.
  // Purely a state marker: it never hides or reveals any content.
  useEffect(() => {
    const sections = nav
      .map(({ id }) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)
    if (sections.length === 0 || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [nav])

  return (
    <nav className="side-index" aria-label="Sections">
      <ol>
        {nav.map(({ id, label }, i) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? 'true' : undefined}
              className="side-index__link"
            >
              <span className="side-index__num">{pad(i + 1)}</span>
              <span className="side-index__label">{label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
