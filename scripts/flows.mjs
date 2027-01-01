/** Uses the app like a person: reads the book to every ending, draws, saves, exports, plays a quiz, reloads. */
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { join, extname } from 'node:path'
const ROOT = join(process.cwd(), 'dist/spa'), OUT = join(process.cwd(), 'dist/shots'); await mkdir(OUT, { recursive: true })
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
const srv = createServer(async (q, r) => { const p = decodeURIComponent(q.url.split('?')[0]); try { const d = await readFile(join(ROOT, p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': TYPES[extname(p)] || 'text/html' }); r.end(d) } catch { r.writeHead(404); r.end() } }).listen(4180)
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, acceptDownloads: true }), page = await ctx.newPage()
const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errs.push(m.text()))
const go = async (r) => { await page.goto(`http://localhost:4180/#${r}`); await page.waitForTimeout(350) }
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) errs.push(m) }
const store = (k) => page.evaluate((x) => JSON.parse(localStorage.getItem('animation-universe:v1:' + x) || 'null'), k)
const shot = (n) => page.screenshot({ path: join(OUT, `flow_${n}.png`) })
// 1. The book: five runs, each aiming at another ending
await go('/book')
for (let run = 0; run < 5; run++) {
  if (!run) await page.getByRole('button', { name: 'Отвори плика' }).click()
  for (let i = 0; i < 45; i++) {
    await page.waitForTimeout(90)
    if (await page.locator('.end').count()) break
    const skip = page.getByRole('button', { name: 'Покажи решението' }); if (await skip.count()) { if (!run) await shot('puzzle' + i); await skip.click(); await page.waitForTimeout(60) }
    if (!run && [1, 4, 12].includes(i)) await shot('book' + i)
    if (await page.locator('.pad').count() && !run) { await page.locator('.pad').scrollIntoViewIfNeeded(); await page.waitForTimeout(500); const bx = await page.locator('.pad').boundingBox(); await page.mouse.move(bx.x + 60, bx.y + 60); await page.mouse.down(); await page.mouse.move(bx.x + 260, bx.y + 160, { steps: 8 }); await page.mouse.move(bx.x + 420, bx.y + 70, { steps: 8 }); await page.mouse.up(); await shot('frame24') }
    const all = page.locator('.choices button'), last = (await all.count()) === 5
    if (last) { const free = page.locator('.choices button:enabled'), have = (await store('book')).endings; const names = { 0: 'premiere', 1: 'names', 2: 'quiet', 3: 'chain', 4: 'drawer' }; let hit = false; for (let k = 0; k < 5; k++) if (await all.nth(k).isEnabled() && !have.includes(names[k])) { await all.nth(k).click(); hit = true; break } if (!hit) await free.last().click(); continue }
    // seek trust on the way: prefer choices that open the letters
    const want = page.locator('.choices button', { hasText: /Прочетохте|Тогава ми кажете|Сядаш до нея|Елате с нас|Ще го намерим|Нора/ }); await (await want.count() ? want.first() : all.nth(run % (await all.count()))).click()
  }
  await shot('ending' + run); if (run < 4) { await page.getByRole('button', { name: 'Изживей го отново' }).click(); await page.waitForTimeout(250); await page.locator('.q-dialog').getByRole('button', { name: 'Започни отначало' }).click(); await page.waitForTimeout(250) }
}
const bk = await store('book'); ok(bk.endings.length === 5, `endings found: ${bk.endings}`); ok((await store('frame24'))?.startsWith('data:image'), 'frame 24 kept')
await page.getByRole('button', { name: 'Тефтер' }).click(); await page.waitForTimeout(500); await shot('notebook'); await page.keyboard.press('Escape')
// 2. Library
await go('/films/daisy'); await page.getByRole('button', { name: 'Добави в любими' }).click(); await page.getByRole('button', { name: 'Гледано' }).click(); await page.locator('.q-rating__icon-container').nth(3).click(); await page.locator('.save textarea').first().fill('Квадратът губи.'); await page.getByRole('button', { name: 'Запази бележката' }).click()
await page.reload(); await page.waitForTimeout(400); const it = (await store('collection')).items['film:daisy']; ok(it.fav && it.status === 'seen' && it.rating === 4 && it.note, 'library survives reload'); await go('/collection/stats'); await shot('stats')
// 3. Storyboard
await go('/storyboard'); await page.getByRole('button', { name: 'Нов проект' }).first().click(); await page.locator('.q-dialog input').first().fill('Чайникът се колебае'); await page.getByRole('button', { name: 'Създай' }).click(); await page.waitForTimeout(400); await shot('board')
await page.locator('.pn .tile').nth(1).click(); await page.waitForTimeout(500); const pb = await page.locator('.pad').boundingBox(); await page.mouse.move(pb.x + 80, pb.y + 90); await page.mouse.down(); await page.mouse.move(pb.x + 300, pb.y + 200, { steps: 10 }); await page.mouse.up(); await page.locator('.ed textarea').nth(1).fill('Още две минути…'); await shot('editor'); await page.locator('.ed').getByRole('button', { name: 'Затвори' }).click(); await page.waitForTimeout(400)
await page.locator('.pn').first().getByRole('button', { name: 'Премести напред' }).click(); ok((await store('storyboard')).projects[0].scenes[0].panels[0].image.length > 100, 'panel reordered with its drawing')
for (const kind of ['PDF', 'PNG']) { await page.getByRole('button', { name: 'Изтегли' }).first().click(); await page.waitForTimeout(250); const [d] = await Promise.all([page.waitForEvent('download'), page.locator('.q-menu').getByText(kind, { exact: true }).click()]); await d.saveAs(join(OUT, 'board.' + kind.toLowerCase())); ok(true, `${kind}: ${d.suggestedFilename()}`); await page.waitForTimeout(300) }
await page.getByRole('button', { name: 'Пусни аниматика' }).click(); await page.waitForTimeout(900); await shot('animatic'); await page.keyboard.press('Escape')
// 4. Character
await go('/character-design'); await page.getByRole('button', { name: 'Изненадай ме' }).click(); await page.getByRole('tab', { name: 'Характер' }).click(); await page.locator('.tools input').first().fill('Гого Фенерджията'); await page.locator('.tools input').nth(1).fill('Последният фенерджия в града'); await page.getByRole('button', { name: 'Запази героя' }).click(); ok((await store('characterDesign')).saved.length === 1, 'character saved')
for (const [k, n] of [['Завъртане', 'turn'], ['Изражения', 'faces'], ['Пози', 'poses']]) { await page.locator('.paper').getByRole('button', { name: k }).click(); await page.waitForTimeout(150); await shot('char_' + n) }
{ const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Изтегли модел лист' }).click()]); await d.saveAs(join(OUT, 'sheet.png')); ok(true, d.suggestedFilename()) }
// 5. Quiz
await go('/quiz'); await page.getByRole('button', { name: 'Смесен кръг' }).click()
for (let i = 0; i < 8; i++) { await page.waitForTimeout(200); if (i < 3) await shot('quiz' + i); if (await page.locator('.cells').count()) await page.getByRole('button', { name: 'Покажи решението' }).click(); else await page.locator('.op button').first().click(); await page.getByRole('button', { name: /Следващ въпрос|Виж резултата/ }).click() }
ok(await page.locator('.fin').count() === 1, 'quiz finished'); await shot('quizend')
// 6. Lesson, lab, search, map, language
await go('/academy/timing'); for (let i = 0; i < 3; i++) { await page.locator('.op button').nth(i).click(); if (await page.locator('.op .good').count()) break } ok(!!(await store('academy')).done.timing, 'lesson finished')
await go('/lab/followthrough'); await page.locator('.q-slider').first().click({ position: { x: 20, y: 10 } }); ok((await store('achievement')).done.principle?.includes('followthrough'), 'lab principle counted')
await page.keyboard.press('Control+k'); await page.waitForTimeout(300); await page.keyboard.type('донев'); await page.waitForTimeout(400); await shot('search'); await page.keyboard.press('Enter'); await page.waitForTimeout(400); ok(/donev/.test(page.url()), 'search opens Donev')
await go('/map'); await page.locator('g.dot').nth(3).click(); await page.waitForTimeout(300); await shot('mapzoom'); await page.locator('.map').getByRole('button', { name: 'Европа' }).click(); await page.waitForTimeout(300); await shot('mapeu')
await page.getByRole('button', { name: 'Език' }).click(); await page.waitForTimeout(300); ok(await page.locator('h1').first().innerText() === 'World of animation', 'language switch')
await go('/profile'); await shot('profile'); { const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download a copy' }).click()]); const f = join(OUT, 'backup.json'); await d.saveAs(f); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(400); await page.locator('input[type=file]').setInputFiles(f); await page.waitForTimeout(900); ok((await store('book')).endings.length === 5, 'backup restored') }
await browser.close(); srv.close(); console.log(errs.length ? [...new Set(errs)].join('\n') : 'ALL OK'); process.exit(errs.length ? 1 : 0)
