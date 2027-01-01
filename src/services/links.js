/** Look-up links built from a title. They open a search on an authoritative site, so they can't go stale. */
const q = encodeURIComponent
export const wiki = (page, lang = 'en') => `https://${lang}.wikipedia.org/wiki/${q(page.replace(/ /g, '_')).replace(/%2C/g, ',').replace(/%3A/g, ':').replace(/%28/g, '(').replace(/%29/g, ')')}`
export const commons = (term) => `https://commons.wikimedia.org/w/index.php?search=${q(term)}`
export const trailer = (title, year) => `https://www.youtube.com/results?search_query=${q(`${title} ${year} official trailer`)}`
export const archiveOrg = (term) => `https://archive.org/search?query=${q(term)}`
export const awn = (term) => `https://www.awn.com/search/node/${q(term)}`
