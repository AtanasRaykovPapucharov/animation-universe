<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useLocalized } from '@/composables/useLocalized'
import { search } from '@/services/search'
const open = defineModel({ type: Boolean })
const { t, L } = useLocalized()
const router = useRouter()
const q = ref('')
const at = ref(0)
const hits = computed(() => search(q.value))
watch(q, () => { at.value = 0 })
const go = (h) => { if (h) { open.value = false; q.value = ''; router.push(h.to) } }
const onKey = (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); at.value = Math.min(hits.value.length - 1, at.value + 1) }
  if (e.key === 'ArrowUp') { e.preventDefault(); at.value = Math.max(0, at.value - 1) }
  if (e.key === 'Enter') go(hits.value[at.value])
}
</script>

<template>
  <q-dialog v-model="open" position="top">
    <q-card class="box">
      <q-input v-model="q" autofocus outlined debounce="80" :placeholder="t('search.placeholder')" :aria-label="t('nav.search')" @keydown="onKey"><template #prepend><q-icon name="search" /></template><template #append><q-btn flat round dense icon="close" :aria-label="t('common.close')" @click="open = false" /></template></q-input>
      <q-list v-if="hits.length" class="res">
        <q-item v-for="(h, i) in hits" :key="h.key" clickable :active="i === at" active-class="act" @click="go(h)">
          <q-item-section avatar><q-icon :name="h.icon" /></q-item-section>
          <q-item-section><q-item-label>{{ L(h.title) }}</q-item-label><q-item-label caption class="muted">{{ t(`types.${h.type}`) }}<template v-if="h.sub">, {{ h.sub }}</template></q-item-label></q-item-section>
        </q-item>
      </q-list>
      <p v-else class="muted q-pa-md q-mb-none">{{ q ? t('search.none', { q }) : t('search.hint') }}</p>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.box{width:min(94vw,640px);padding:12px;margin-top:70px}
.res{max-height:58vh;overflow:auto;margin-top:8px}
.act{background:var(--panel-2);color:var(--ink)}
</style>
