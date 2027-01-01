/**
 * Opens every route in both languages and two screen sizes, fails on any page error, missing translation
 * or sideways scrolling. Build first. Usage: npm run test:e2e [-- shots]
 */
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { join, extname } from 'node:path'
const ROOT = join(process.cwd(), process.env.DIST || 'dist/spa'), SHOTS = process.argv.includes('shots') ? join(process.cwd(), 'dist/shots') : ''
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' }
const srv = createServer(async (q, r) => { const p = decodeURIComponent(q.url.split('?')[0]); try { const d = await readFile(join(ROOT, p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': TYPES[extname(p)] || 'text/html', 'content-security-policy': "default-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'" }); r.end(d) } catch { r.writeHead(404); r.end() } }).listen(4179)
const ROUTES = ['/', '/book', '/history', '/history/bulgarian', '/encyclopedia/techniques/silhouette', '/encyclopedia/principles', '/encyclopedia/production/animatic', '/encyclopedia/glossary', '/films', '/films/daisy', '/films/apostol', '/series', '/series/bebop', '/characters', '/characters/carl', '/studios', '/studios/sofia', '/animators', '/animators/ushev', '/map', '/map/bg', '/lab', ...['squash', 'anticipation', 'staging', 'posing', 'followthrough', 'easing', 'arcs', 'secondary', 'timing', 'exaggeration', 'solid', 'appeal'].map((x) => '/lab/' + x), '/academy', '/academy/walk', '/storyboard', '/character-design', '/museum', '/museum/birth', '/museum/eastern', '/festivals', '/festivals/varna', '/quiz', '/quiz/principles', '/discover', ...['film', 'frames', 'backstage', 'lost', 'trivia', 'styles', 'sound', 'machine', 'cinema', 'desk', 'archive', 'portfolio'].map((x) => '/discover/' + x), '/collection', '/collection/stats', '/profile', '/nope']
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] })
let fails = 0
if (SHOTS) await mkdir(SHOTS, { recursive: true })
for (const [loc, theme, w, h] of [['bg', 'dark', 1280, 800], ['en', 'light', 390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } })
  await ctx.addInitScript(([l, t]) => { if (!localStorage.getItem('animation-universe:v1:app')) localStorage.setItem('animation-universe:v1:app', JSON.stringify({ locale: l, theme: t, onion: true, sound: false })) }, [loc, theme])
  const page = await ctx.newPage(); let errs = []
  page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/404|willReadFrequently/.test(m.text())) errs.push(m.text()) })
  for (const r of ROUTES) {
    errs = []
    await page.goto(`http://localhost:4179/#${r}`); await page.waitForTimeout(r === '/' ? 900 : 320)
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    const raw = await page.evaluate(() => (document.body.innerText.match(/\b(nav|common|home|film|book|lab|map|board|design|discover|quiz|profile|collection|filter|facet|source|field|museum|academy)\.[a-z]\w+/gi) || []).slice(0, 3))
    if (over > 1) errs.push(`wider than the screen by ${over}px`); if (raw.length) errs.push('untranslated ' + raw)
    if (errs.length) { fails++; console.log(loc, r, [...new Set(errs)].slice(0, 3).join(' | ').slice(0, 400)) }
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${loc}${r.replaceAll('/', '_')}.png`) })
  }
  await ctx.close()
}
await browser.close(); srv.close()
console.log(fails ? `${fails} problems` : `OK: ${ROUTES.length} routes × 2`); process.exit(fails ? 1 : 0)
