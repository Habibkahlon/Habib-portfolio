// Static woff files for the 3D text (troika reads TTF/OTF/WOFF, not WOFF2).
// Vite hashes and serves them; they are only requested when the 3D loads.
import sansUrl from '../../node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-700-normal.woff?url'
import serifUrl from '../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff?url'

export const FONT_SANS = sansUrl
export const FONT_SERIF = serifUrl
