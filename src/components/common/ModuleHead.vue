<script setup>
/** Opening band of a module: its own colour field and its own moving picture. */
import AnimStage from '@/components/animation/AnimStage.vue'
defineProps({ title: { type: String, required: true }, lead: { type: String, default: '' }, bg: { type: String, default: '#4a2f80' }, ink: { type: String, default: '#f5eddc' }, draw: { type: Function, default: null }, frames: { type: Number, default: 96 } })
</script>

<template>
  <header class="head" :style="{ background: bg, color: ink }">
    <div class="wrap in" :class="{ solo: !draw }">
      <div class="tx"><h1>{{ title }}</h1><p class="read">{{ lead }}</p><slot /></div>
      <anim-stage v-if="draw" class="pic" :draw="draw" :frames="frames" ratio="5 / 3" />
    </div>
  </header>
</template>

<style scoped>
.in{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:stretch;gap:clamp(20px,4vw,56px)}
.solo{grid-template-columns:minmax(0,1fr)}
.tx{padding-block:clamp(36px,6vw,72px)}
.tx p{margin-top:18px;max-width:46ch}
.pic{align-self:end}
.pic :deep(canvas){border-radius:var(--r) var(--r) 0 0}
@media(max-width:800px){.in{grid-template-columns:minmax(0,1fr);gap:0}.tx{padding-bottom:24px}}
</style>
