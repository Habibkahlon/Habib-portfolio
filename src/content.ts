import raw from '../content.json'

export interface Heading {
  text?: string
  accent: string
}

export interface Project {
  title: string
  when: string
  tags: string[]
  summary: string
  fact: string
  /** Optional repository URL. The "View on GitHub" link shows only when set. */
  link?: string
}

export interface EarlierItem {
  title: string
  summary: string
}

export interface Content {
  tier: 'LITE' | 'STANDARD' | 'SHOWCASE'
  site: { url: string; title: string; description: string }
  ui: {
    nav: { id: string; label: string }[]
    intro: {
      greeting: string
      seeWork: string
      github: string
      whatsapp: string
      email: string
    }
    projectLink: string
    headings: {
      work: Heading
      earlier: Heading
      skills: Heading
      offer: Heading
      contact: Heading
    }
    contact: { intro: string }
  }
  name: string
  shortName: string
  city: string
  pitch: string
  status: string
  education: string
  contact: {
    email: string
    whatsapp: string
    github: string
    linkedin: string
  }
  projects: Project[]
  earlier: EarlierItem[]
  skills: Record<string, string[]>
  offer: { heading: string; intro: string[]; checks: string[] }
}

export const content = raw as Content

/** WhatsApp accepts a full link or just the number (digits, optional +). */
function whatsappHref(value: string): string {
  const trimmed = value.trim()
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://wa.me/${trimmed.replace(/\D/g, '')}`
}

export interface ContactLink {
  key: 'whatsapp' | 'email' | 'github' | 'linkedin'
  label: string
  href: string
  external: boolean
}

/**
 * Contact buttons stay hidden until `email` or `whatsapp` is set.
 * GitHub and LinkedIn come from content.json and are always listed.
 */
export function getContactLinks(): {
  direct: ContactLink[]
  profiles: ContactLink[]
} {
  const { contact, ui } = content
  const direct: ContactLink[] = []
  if (contact.whatsapp.trim()) {
    direct.push({
      key: 'whatsapp',
      label: ui.intro.whatsapp,
      href: whatsappHref(contact.whatsapp),
      external: true,
    })
  }
  if (contact.email.trim()) {
    direct.push({
      key: 'email',
      label: ui.intro.email,
      href: `mailto:${contact.email.trim()}`,
      external: false,
    })
  }
  const profiles: ContactLink[] = []
  if (contact.github.trim()) {
    profiles.push({
      key: 'github',
      label: 'GitHub',
      href: contact.github,
      external: true,
    })
  }
  if (contact.linkedin.trim()) {
    profiles.push({
      key: 'linkedin',
      label: 'LinkedIn',
      href: contact.linkedin,
      external: true,
    })
  }
  return { direct, profiles }
}
