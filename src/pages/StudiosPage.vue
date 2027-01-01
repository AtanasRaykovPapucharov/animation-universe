<script setup>
import { useLocalized } from '@/composables/useLocalized'
import { useFacets } from '@/composables/useFacets'
import { useStudiosStore } from '@/stores/studios'
import { SETS } from '@/engine/sets'
import ModuleHead from '@/components/common/ModuleHead.vue'
import ArchiveBrowser from '@/components/common/ArchiveBrowser.vue'
const { t } = useLocalized()
const store = useStudiosStore()
const facets = useFacets(['country', 'technique', 'status', 'decade'])
</script>

<template>
  <div><module-head :title="t('studios.title')" :lead="t('studios.lead')" bg="#26262f" :draw="SETS.studio" /><archive-browser :store="store" type="studio" :facets="facets" :fields="['name','en','city','founders','history']" min="250px" /></div>
</template>
