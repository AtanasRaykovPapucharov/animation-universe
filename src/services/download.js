/** Saves a generated file. In a hosted preview it asks the host; in a normal browser it uses a link. */
let host
async function hostSaver() {
  if (host === undefined) host = globalThis.claude?.use ? globalThis.claude.use('downloads').catch(() => null) : null
  return host
}
export async function saveFile(filename, data) {
  const blob = data instanceof Blob ? data : new Blob([data], { type: 'application/json' })
  const d = await hostSaver()
  if (d) { await d.save({ filename, data: blob }); return }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = filename
  document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}
/** File names keep letters of any alphabet, digits, space, dot, dash. */
export const safeName = (s) => (s || 'untitled').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 60) || 'untitled'
export const canvasBlob = (c, type = 'image/png', quality) => new Promise((ok) => c.toBlob(ok, type, quality))
