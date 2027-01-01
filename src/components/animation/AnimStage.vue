<script setup>
/** Canvas player with a scrubbable frame strip. draw(ctx, w, h, frame) is any function from src/engine. */
import { ref, computed, watch } from 'vue'
import { useCanvas } from '@/composables/useCanvas'
import { useLocalized } from '@/composables/useLocalized'
const props = defineProps({
  draw: { type: Function, required: true }, frames: { type: Number, default: 96 }, controls: { type: Boolean, default: false },
  fpsChoices: { type: Array, default: () => [24, 12, 8] }, ratio: { type: String, default: '16 / 9' }, label: { type: String, default: '' }, stepping: { type: Boolean, default: false }, autoplay: { type: Boolean, default: true }
})
const emit = defineEmits(['frame'])
const { t } = useLocalized()
const cv = ref(null)
const fps = ref(props.fpsChoices[0])
// The film always runs at 24; a lower rate holds each drawing for longer.
const hold = computed(() => 24 / fps.value)
const { frame, playing, seek, paint, toggle } = useCanvas(cv, (c, w, h, f) => props.draw(c, w, h, Math.floor(f / hold.value) * hold.value), { frames: () => props.frames, autoplay: props.autoplay, still: Math.floor(props.frames * 0.3) })
watch(() => [props.draw, fps.value], paint)
watch(frame, (f) => emit('frame', f))
watch(() => props.frames, (n) => { if (frame.value >= n) seek(0) })
const step = (d) => { playing.value = false; seek(frame.value + d) }
defineExpose({ seek, paint, playing, frame, step })
</script>

<template>
  <div class="stage">
    <canvas ref="cv" :style="{ aspectRatio: ratio }" role="img" :aria-label="label || t('stage.label')" />
    <div v-if="controls" class="ctl">
      <q-btn round unelevated class="play" :icon="playing ? 'pause' : 'play_arrow'" :aria-label="playing ? t('stage.pause') : t('stage.play')" @click="toggle" />
      <template v-if="stepping"><q-btn flat round icon="chevron_left" :aria-label="t('stage.prev')" @click="step(-1)" /><q-btn flat round icon="chevron_right" :aria-label="t('stage.next')" @click="step(1)" /></template>
      <div class="strip">
        <input type="range" min="0" :max="frames - 1" step="1" :value="frame" :aria-label="t('stage.frame')" @input="playing = false; seek(+$event.target.value)">
        <span class="num">{{ frame + 1 }}/{{ frames }}</span>
      </div>
      <div class="fps" role="group" :aria-label="t('stage.fps')"><button v-for="n in fpsChoices" :key="n" type="button" class="chip" :aria-pressed="fps === n" @click="fps = n">{{ n }}</button><span class="small">{{ t('stage.perSecond') }}</span></div>
    </div>
  </div>
</template>

<style scoped>
.stage{display:block;min-width:0}
canvas{display:block;width:100%;border-radius:var(--r);background:#1a1c4c;touch-action:pan-y}
.ctl{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-top:12px}
.play{background:var(--accent);color:var(--accent-ink);width:46px;height:46px}
.strip{flex:1 1 180px;display:flex;align-items:center;gap:10px;min-width:0}
.num{font-variant-numeric:tabular-nums;min-width:58px;text-align:end;color:var(--ink-2)}
.fps{display:flex;align-items:center;gap:6px}
input[type=range]{flex:1;min-width:60px;height:34px;appearance:none;background:repeating-linear-gradient(90deg,var(--accent) 0 1.5px,transparent 1.5px 8px) center/100% 12px no-repeat;cursor:pointer}
input[type=range]::-webkit-slider-thumb{appearance:none;width:12px;height:30px;border-radius:3px;background:var(--hot);border:0}
input[type=range]::-moz-range-thumb{width:12px;height:30px;border-radius:3px;background:var(--hot);border:0}
</style>
