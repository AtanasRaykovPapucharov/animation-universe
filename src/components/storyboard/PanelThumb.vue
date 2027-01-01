<script setup>
import { ref, onMounted, watch } from 'vue'
import { drawShot } from '@/engine/shots'
const props = defineProps({ panel: { type: Object, default: null }, ratio: { type: Number, default: 16 / 9 } })
const cv = ref(null)
const paint = () => { const c = cv.value; if (!c || !props.panel) return; c.width = 480; c.height = Math.round(480 / props.ratio); drawShot(c.getContext('2d'), c.width, c.height, props.panel) }
onMounted(paint)
watch(() => [props.panel?.shot, props.panel?.angle, props.panel?.move, props.panel?.image, props.panel?.id], paint, { flush: 'post' })
</script>

<template>
  <span class="th" :style="{ aspectRatio: ratio }"><img v-if="panel?.image" :src="panel.image" alt=""><canvas v-else ref="cv" /></span>
</template>

<style scoped>.th{display:block;background:#eee6d3;border-radius:3px;overflow:hidden}.th>*{display:block;width:100%;height:100%;object-fit:cover}</style>
