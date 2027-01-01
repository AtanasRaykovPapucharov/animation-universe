export const TAU = Math.PI * 2
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const inOut = (t) => t * t * (3 - 2 * t)
export const outQuad = (t) => 1 - (1 - t) ** 2
export const inQuad = (t) => t * t
/** Progress of frame f inside [a, b], clamped to 0..1 */
export const span = (f, a, b) => clamp((f - a) / (b - a || 1))

/** Small seeded generator: same seed, same drawing. */
export function seeded(seed) {
  let h = 1779033703
  const s = String(seed)
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 3432918353), (h = (h << 13) | (h >>> 19))
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}
