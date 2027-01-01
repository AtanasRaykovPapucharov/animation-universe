/** LocalStorage with a version prefix. Never throws: a blocked or full storage only reports false. */
const PREFIX = 'animation-universe:v1:'
export function load(key) {
  try { return JSON.parse(localStorage.getItem(PREFIX + key)) } catch { return null }
}
export function save(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true } catch { return false }
}
export function clearAll() {
  try { Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k)) } catch { /* storage unavailable */ }
}
export function dumpAll() {
  const out = {}
  try { Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => { out[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k)) }) } catch { /* storage unavailable */ }
  return out
}
