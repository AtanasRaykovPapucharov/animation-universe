<script setup>
import { useLocalized } from '@/composables/useLocalized'
import { useFacets } from '@/composables/useFacets'
import { useAnimatorsStore } from '@/stores/animators'
import { SETS } from '@/engine/sets'
import ModuleHead from '@/components/common/ModuleHead.vue'
import ArchiveBrowser from '@/components/common/ArchiveBrowser.vue'
const { t } = useLocalized()
const store = useAnimatorsStore()
const facets = useFacets(['country', 'technique', 'studio', 'decade'])
</script>

<template>
  <div><module-head :title="t('animators.title')" :lead="t('animators.lead')" bg="#4a2f80" :draw="SETS.desk" /><archive-browser :store="store" type="animator" :facets="facets" :fields="['bg','name','bio','place']" /></div>
</template>
