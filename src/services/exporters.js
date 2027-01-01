/** Storyboard pages are painted on canvas, so Cyrillic text survives the trip into PDF. */
import { drawShot } from '@/engine/shots'
import { ratioOf } from '@/data/storyboardTemplates'
import { figureDoc, EXPRESSIONS, VIEWS, POSES } from '@/engine/figure'
import { canvasBlob } from './download'

const img = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src })
function wrap(c, text, x, y, w, lh, max) {
  let line = '', k = 0
  for (const word of String(text || '').replace(/\s+/g, ' ').split(' ')) {
    if (c.measureText(line + word).width > w && line) { if (++k >= max) { c.fillText(line.trim() + '…', x, y); return y + lh } c.fillText(line.trim(), x, y); y += lh; line = '' }
    line += word + ' '
  }
  if (line.trim()) { c.fillText(line.trim(), x, y); y += lh }
  return y
}
/** label(kind, value) translates shot, angle, move and transition codes. */
export async function storyboardPages(project, label) {
  await document.fonts?.ready
  const W = 1754, H = 1240, M = 70, cols = 3, gap = 36, cw = (W - 2 * M - gap * (cols - 1)) / cols, ih = cw / ratioOf(project.ratio), rows = 2
  const cells = project.scenes.flatMap((s, si) => s.panels.map((p, pi) => ({ p, no: `${si + 1}.${pi + 1}`, scene: s.title })))
  const pages = []
  for (let a = 0; a < Math.max(1, cells.length); a += cols * rows) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d')
    c.fillStyle = '#fffdf7'; c.fillRect(0, 0, W, H); c.fillStyle = '#14163a'
    c.font = '38px "Yeseva One", serif'; c.fillText(project.title, M, 72)
    c.font = '20px "Sofia Sans Variable", sans-serif'; c.textAlign = 'right'; c.fillText(`${a / (cols * rows) + 1} / ${Math.ceil(cells.length / (cols * rows)) || 1}`, W - M, 72); c.textAlign = 'left'
    const rowH = (H - 120 - 40) / rows
    for (const [i, { p, no, scene }] of cells.slice(a, a + cols * rows).entries()) {
      const x = M + (i % cols) * (cw + gap), y = 112 + Math.floor(i / cols) * rowH, maxH = Math.min(ih, rowH * 0.58)
      c.save(); c.beginPath(); c.rect(x, y, cw, maxH); c.clip()
      const im = p.image && await img(p.image)
      if (im) c.drawImage(im, x, y, cw, maxH); else { c.translate(x, y); drawShot(c, cw, maxH, p) }
      c.restore(); c.strokeStyle = '#14163a'; c.lineWidth = 2; c.strokeRect(x, y, cw, maxH)
      let ty = y + maxH + 28; c.fillStyle = '#14163a'
      c.font = '700 19px "Sofia Sans Variable", sans-serif'; ty = wrap(c, `${no}  ${scene}  (${p.duration} s)`, x, ty, cw, 24, 1)
      c.font = '17px "Sofia Sans Variable", sans-serif'; c.fillStyle = '#55527a'; ty = wrap(c, [label('shot', p.shot), label('angle', p.angle), label('move', p.move), label('transition', p.transition)].join(', '), x, ty, cw, 22, 2)
      c.fillStyle = '#14163a'; if (p.action) ty = wrap(c, p.action, x, ty + 2, cw, 22, 3); if (p.dialogue) { c.font = 'italic 17px "Vollkorn Variable", serif'; ty = wrap(c, `„${p.dialogue}“`, x, ty + 2, cw, 22, 2) } if (p.camera) { c.font = '17px "Sofia Sans Variable", sans-serif'; wrap(c, p.camera, x, ty + 2, cw, 22, 1) }
    }
    pages.push(cv)
  }
  return pages
}
export async function pagesToPdf(pages) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' })
  pages.forEach((p, i) => { if (i) doc.addPage(); doc.addImage(p.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 841.89, 595.28) })
  return doc.output('blob')
}
export async function pagesToPng(pages) {
  if (pages.length === 1) return canvasBlob(pages[0])
  const c = document.createElement('canvas'); c.width = pages[0].width; c.height = pages[0].height * pages.length
  pages.forEach((p, i) => c.getContext('2d').drawImage(p, 0, i * p.height)); return canvasBlob(c)
}
export async function characterSheet(d, t) {
  await document.fonts?.ready
  const c = document.createElement('canvas'); c.width = 1800; c.height = 1300; const x = c.getContext('2d')
  x.fillStyle = '#fffdf7'; x.fillRect(0, 0, 1800, 1300); x.fillStyle = '#14163a'; x.font = '64px "Yeseva One", serif'; x.fillText(d.name || t('design.unnamed'), 70, 104); x.font = '26px "Sofia Sans Variable", sans-serif'; x.fillText(d.role || '', 70, 146)
  const put = async (o, px, py, w) => { const i = await img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(figureDoc(d, o, 600, 720))); if (i) x.drawImage(i, px, py, w, w * 1.2) }
  const cap = (s, px, py) => { x.textAlign = 'center'; x.font = '22px "Sofia Sans Variable", sans-serif'; x.fillText(s, px, py); x.textAlign = 'left' }
  for (const [i, v] of VIEWS.entries()) { await put({ view: v }, 60 + i * 290, 180, 290); cap(t(`design.view.${v}`), 205 + i * 290, 556) }
  await put({ silhouette: true, pose: 'hero' }, 1290, 180, 290); cap(t('design.silhouette'), 1435, 556)
  for (const [i, p] of Object.keys(POSES).slice(1, 5).entries()) { await put({ pose: p, view: 'quarter' }, 60 + i * 240, 590, 240); cap(t(`design.pose.${p}`), 180 + i * 240, 912) }
  for (const [i, e] of Object.keys(EXPRESSIONS).entries()) { const px = 70 + i * 212; x.save(); x.beginPath(); x.rect(px, 950, 196, 196); x.clip(); x.fillStyle = '#eee6d3'; x.fillRect(px, 950, 196, 196); const im = await img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(figureDoc({ ...d, heads: 1.8, headSize: 0.9 }, { expression: e }, 900, 1080))); if (im) x.drawImage(im, 150, 20, 600, 480, px, 950 + 20, 196, 157); x.restore(); cap(t(`design.expr.${e}`), px + 98, 1176) }
  ;['skin', 'main', 'accent', 'dark', 'extra'].forEach((k, i) => { x.fillStyle = d[k]; x.fillRect(1050 + i * 130, 640, 116, 116); x.fillStyle = '#14163a'; cap(d[k], 1108 + i * 130, 786) })
  x.font = '23px "Sofia Sans Variable", sans-serif'; wrap(x, [d.personality, d.want, d.flaw].filter(Boolean).join('. '), 1050, 836, 660, 30, 3)
  return canvasBlob(c)
}
