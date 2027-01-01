<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useLocalized } from '@/composables/useLocalized'
import { PRINCIPLES } from '@/data/encyclopedia/principles'
import { useAchievementStore } from '@/stores/achievement'
import PrincipleStage from '@/components/animation/PrincipleStage.vue'
import RefChips from '@/components/common/RefChips.vue'
const props = defineProps({ id: { type: String, default: '' } })
const { t, L } = useLocalized()
const router = useRouter()
const a = useAchievementStore()
const p = computed(() => PRINCIPLES.find((x) => x.id === props.id) || PRINCIPLES[0])
const i = computed(() => PRINCIPLES.indexOf(p.value))
const compare = ref(true)
const touched = reactive({})
const tried = (id) => { if (!touched[id]) { touched[id] = true; a.record('principle', id, 10) } }
watch(() => props.id, (id) => { if (id) a.record('principleSeen', id, 2) }, { immediate: true })
</script>

<template>
  <div class="lab">
    <div class="wrap section">
      <div class="spread"><div><h1>{{ t('lab.title') }}</h1><p class="read q-mt-md q-mb-none">{{ t('lab.lead') }}</p></div><p class="done">{{ t('lab.done', { n: a.count('principle') }) }}</p></div>
      <nav class="pick" :aria-label="t('lab.pick')"><router-link v-for="(x, n) in PRINCIPLES" :key="x.id" :to="`/lab/${x.id}`" :class="{ on: x.id === p.id, ok: a.has('principle', x.id) }"><b>{{ n + 1 }}</b><span>{{ L(x.name) }}</span></router-link></nav>
      <div class="bench">
        <div><principle-stage :id="p.id" :key="p.id" :compare="compare" sliders @touch="tried(p.id)" /></div>
        <div class="tx"><h2>{{ L(p.name) }}</h2><p class="read q-mt-md">{{ L(p.text) }}</p><p class="look"><b>{{ t('lab.look') }}</b> {{ L(p.look) }}</p><p><b>{{ t('lab.use') }}</b> {{ L(p.use) }}</p>
          <q-toggle v-model="compare" color="deep-orange-4" :label="t('lab.compare')" />
          <p class="q-mt-md q-mb-sm"><b>{{ t('lab.film') }}</b></p><ref-chips :refs="[`film:${p.film}`]" />
          <div class="row-wrap q-mt-lg"><q-btn no-caps flat class="btn-line" icon="arrow_back" :aria-label="t('common.prev')" :disable="!i" @click="router.push(`/lab/${PRINCIPLES[i - 1].id}`)" /><q-btn no-caps unelevated class="btn-main" icon-right="arrow_forward" :label="t('lab.next')" @click="router.push(`/lab/${PRINCIPLES[(i + 1) % 12].id}`)" /></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.done{font-family:var(--font-display);font-size:1.3rem;color:var(--accent);margin:0}
.pick{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;margin:30px 0}
.pick a{display:flex;gap:10px;align-items:baseline;color:var(--ink);text-decoration:none;background:var(--panel);border-radius:var(--r);padding:10px 12px;line-height:1.2;min-height:58px}
.pick b{font-family:var(--font-display);font-weight:400;font-size:1.3rem;color:var(--ink-2)}.pick .ok b{color:var(--accent)}.pick a:hover{background:var(--panel-2)}.pick .on{background:var(--accent);color:var(--accent-ink)}.pick .on b{color:inherit}
.pick span{min-width:0;overflow-wrap:break-word;hyphens:auto}
.bench{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:clamp(20px,4vw,52px);align-items:start}
.look{background:var(--panel);border-radius:var(--r);padding:14px 16px}
@media(max-width:1000px){.pick{grid-template-columns:repeat(3,minmax(0,1fr))}.bench{grid-template-columns:minmax(0,1fr)}}
@media(max-width:560px){.pick{display:flex;overflow-x:auto}.pick a{flex:0 0 150px}}
</style>
