import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Fills the title, meta description and Open Graph tags from content.json,
// so no copy is hard-coded in index.html. Canonical and og:url are only
// emitted once `site.url` is set.
function siteMeta(): Plugin {
  return {
    name: 'site-meta-from-content',
    transformIndexHtml(html) {
      const content = JSON.parse(
        readFileSync(new URL('./content.json', import.meta.url), 'utf8'),
      ) as { site: { url: string; title: string; description: string } }
      const { url, title, description } = content.site
      const urlTags = url
        ? `<link rel="canonical" href="${escapeAttr(url)}" />\n    <meta property="og:url" content="${escapeAttr(url)}" />`
        : ''
      return html
        .replaceAll('%SITE_TITLE%', escapeAttr(title))
        .replaceAll('%SITE_DESCRIPTION%', escapeAttr(description))
        .replace('<!--SITE_URL_TAGS-->', urlTags)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), siteMeta()],
})
