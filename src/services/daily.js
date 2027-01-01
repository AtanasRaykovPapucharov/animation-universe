const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const localDay = () => fmt(new Date())
export const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return fmt(d) }
/** Same pick for everyone all day, a new one tomorrow. Walks the whole list before repeating. */
export function pickOfDay(list, salt = 0) {
  const d = new Date()
  const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5)
  const n = list.length
  const step = [7, 11, 13, 17, 19, 23].find((s) => n % s) || 1
  return list[(day * step + salt) % n]
}
