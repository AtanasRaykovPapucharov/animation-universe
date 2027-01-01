import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
/**
 * Plays draw(ctx, w, h, frame) on a canvas at a given frame rate, counting whole frames.
 * Pauses off-screen and starts paused for people who prefer reduced motion.
 */
export function useCanvas(el, draw, { fps = () => 24, frames = () => 48, autoplay = true, still = 0 } = {}) {
  const frame = ref(still)
  const playing = ref(false)
  let raf = 0, last = 0, seen = true, ro, io, w = 0, h = 0, ctx
  const paint = () => {
    if (!ctx || !w || !h) return
    ctx.save(); ctx.clearRect(0, 0, w, h); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip()
    draw(ctx, w, h, frame.value); ctx.restore()
  }
  const tick = (t) => {
    raf = requestAnimationFrame(tick)
    const step = 1000 / fps()
    if (t - last < step - 1) return
    last = t - last > step * 4 ? t : last + step
    frame.value = (frame.value + 1) % Math.max(1, Math.round(frames()))
    paint()
  }
  const sync = () => { cancelAnimationFrame(raf); if (playing.value && seen) { last = performance.now(); raf = requestAnimationFrame(tick) } else paint() }
  const size = () => {
    const c = el.value; if (!c) return
    const r = c.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1)
    w = r.width; h = r.height; c.width = Math.round(w * d); c.height = Math.round(h * d)
    ctx = c.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0); paint()
  }
  onMounted(() => {
    size()
    ro = new ResizeObserver(size); ro.observe(el.value)
    io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync() }); io.observe(el.value)
    playing.value = autoplay && !matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  onBeforeUnmount(() => { cancelAnimationFrame(raf); ro?.disconnect(); io?.disconnect() })
  watch(playing, sync)
  const seek = (f) => { const n = Math.max(1, Math.round(frames())); frame.value = ((Math.round(f) % n) + n) % n; paint() }
  return { frame, playing, seek, paint, toggle: () => { playing.value = !playing.value } }
}
