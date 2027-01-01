<script setup>
import { computed } from 'vue'
import { figure } from '@/engine/figure'
const props = defineProps({ design: { type: Object, required: true }, view: { type: String, default: 'front' }, expression: { type: String, default: 'neutral' }, pose: { type: String, default: 'stand' }, silhouette: Boolean, face: Boolean })
const d = computed(() => (props.face ? { ...props.design, heads: 1.8, headSize: 0.9 } : props.design))
const art = computed(() => figure(d.value, { view: props.view, expression: props.expression, pose: props.pose, silhouette: props.silhouette }))
</script>

<template><!-- eslint-disable vue/no-v-html --><svg :viewBox="face ? '-100 -335 200 160' : '-170 -350 340 372'" role="img" :aria-label="design.name || 'character'" v-html="art" /></template>

<style scoped>svg{display:block;width:100%;height:100%}</style>
