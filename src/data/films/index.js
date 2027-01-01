import { FEATURES } from './features'
import { SHORTS } from './shorts'
import { BULGARIAN } from './bulgarian'
/**
 * Film record
 *  original / bg / en  titles; `bgWorking: true` = our translation, no confirmed Bulgarian release title
 *  credits             only what is well documented; a missing field means "not entered", never "none"
 *  wiki                English Wikipedia article, used as the starting reference
 *  links               [label, url] of archives and official pages
 */
export const FILMS = [...FEATURES, ...SHORTS, ...BULGARIAN].sort((a, b) => a.year - b.year)
