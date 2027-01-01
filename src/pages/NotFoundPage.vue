<script setup>
import { useLocalized } from '@/composables/useLocalized'
import AnimStage from '@/components/animation/AnimStage.vue'
import { SETS } from '@/engine/sets'
const { t } = useLocalized()
</script>
<template><main class="wrap section" style="max-width:760px"><anim-stage :draw="SETS.projector" /><h1 class="q-mt-lg">{{ t('notFound.title') }}</h1><p class="read q-mt-md">{{ t('notFound.text') }}</p><q-btn no-caps unelevated class="btn-main" to="/" :label="t('nav.home')" /></main></template>
