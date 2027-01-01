<script setup>
import { computed, ref, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useLocalized } from '@/composables/useLocalized'
import { TECHNIQUES } from '@/data/techniques'
import { PRINCIPLES } from '@/data/encyclopedia/principles'
import { ARTICLES, GLOSSARY } from '@/data/encyclopedia/articles'
import { SAMPLES, ERAS } from '@/engine/styles'
import { useAchievementStore } from '@/stores/achievement'
import { norm } from '@/services/search'
import ModuleHead from '@/components/common/ModuleHead.vue'
import AnimStage from '@/components/animation/AnimStage.vue'
import RefChips from '@/components/common/RefChips.vue'
import SaveBar from '@/components/common/SaveBar.vue'
const props = defineProps({ section: { type: String, default: '' }, id: { type: String, default: '' } })
const { t, L, locale } = useLocalized()
const router = useRouter()
const SECTIONS = ['techniques', 'principles', 'character', 'production', 'story', 'technical', 'glossary']
const sec = computed({ get: () => (SECTIONS.includes(props.section) ? props.section : 'techniques'), set: (v) => router.push(`/encyclopedia/${v}`) })
const tech = computed(() => TECHNIQUES.find((x) => x.id === props.id) || TECHNIQUES[0])
const arts = computed(() => ARTICLES.filter((a) => a.section === sec.value))
const q = ref('')
const terms = computed(() => GLOSSARY.filter((g) => !q.value || norm(`${g.term.bg} ${g.term.en} ${L(g.text)}`).includes(norm(q.value))).sort((a, b) => L(a.term).localeCompare(L(b.term), locale.value)))
const open = ref('')
watch(() => [props.section, props.id], async () => {
  if (props.id) { useAchievementStore().record(sec.value === 'techniques' ? 'technique' : 'article', props.id, 3); open.value = props.id; await nextTick(); document.getElementById(`e-${props.id}`)?.scrollIntoView({ block: 'start' }) }
}, { immediate: true, flush: 'post' })
const read = (a, on) => { if (on) useAchievementStore().record('article', a.id, 2) }
</script>

<template>
  <div>
    <module-head :title="t('encyclopedia.title')" :lead="t('encyclopedia.lead')" bg="#26262f" :draw="ERAS[3].draw" />
    <div class="wrap section">
      <q-tabs v-model="sec" no-caps outside-arrows mobile-arrows align="left" :aria-label="t('encyclopedia.title')"><q-tab v-for="s in SECTIONS" :key="s" :name="s" :label="t(`encyclopedia.${s}`)" /></q-tabs>

      <div v-if="sec === 'techniques'" class="tech">
        <nav :aria-label="t('encyclopedia.techniques')"><router-link v-for="x in TECHNIQUES" :key="x.id" :to="`/encyclopedia/techniques/${x.id}`" :class="{ on: x.id === tech.id }">{{ L(x.name) }}</router-link></nav>
        <article :id="`e-${tech.id}`" :key="tech.id">
          <anim-stage :draw="SAMPLES[tech.sample]" controls ratio="16 / 8" /><p class="small muted q-mt-sm">{{ t('common.original') }}</p>
          <h2 class="q-mt-lg">{{ L(tech.name) }}</h2><p class="read q-mt-md">{{ L(tech.how) }}</p><p>{{ L(tech.history) }}</p>
          <div class="pc"><div><h4>{{ t('encyclopedia.pros') }}</h4><p>{{ L(tech.pros) }}</p></div><div><h4>{{ t('encyclopedia.cons') }}</h4><p>{{ L(tech.cons) }}</p></div></div>
          <template v-if="tech.films.length"><h4 class="q-mb-sm">{{ t('encyclopedia.films') }}</h4><ref-chips :refs="tech.films.map((x) => `film:${x}`)" /></template>
          <template v-if="tech.people.length"><h4 class="q-mt-lg q-mb-sm">{{ t('encyclopedia.people') }}</h4><ref-chips :refs="tech.people.map((x) => `animator:${x}`)" /></template>
          <h4 class="q-mt-lg q-mb-sm">{{ t('encyclopedia.related') }}</h4><ref-chips :refs="tech.related.map((x) => `technique:${x}`)" />
          <div class="q-mt-xl"><save-bar :ref-key="`technique:${tech.id}`" /></div>
        </article>
      </div>

      <div v-else-if="sec === 'principles'" class="grid q-mt-lg" style="--min:300px"><router-link v-for="p in PRINCIPLES" :key="p.id" :to="`/lab/${p.id}`" class="tile panel"><h3>{{ L(p.name) }}</h3><p class="q-mt-sm">{{ L(p.text) }}</p><span class="go">{{ t('encyclopedia.toLab') }}</span></router-link></div>

      <div v-else-if="sec === 'glossary'" class="q-mt-lg"><q-input v-model="q" outlined clearable :label="t('encyclopedia.find')" style="max-width:420px" @clear="q = ''" /><dl class="gl q-mt-lg"><div v-for="g in terms" :key="g.term.en"><dt>{{ L(g.term) }}<small v-if="locale === 'bg'" class="muted">{{ g.term.en }}</small></dt><dd>{{ L(g.text) }}</dd></div></dl><p v-if="!terms.length">{{ t('search.none', { q }) }}</p></div>

      <div v-else class="q-mt-lg">
        <p class="read">{{ t(`encyclopedia.${sec}Lead`) }}</p>
        <ol v-if="sec === 'production'" class="pipe" aria-hidden="true"><li v-for="a in arts" :key="a.id" :class="{ on: open === a.id }" /></ol>
        <q-list class="arts"><q-expansion-item v-for="(a, i) in arts" :id="`e-${a.id}`" :key="a.id" group="arts" :model-value="open === a.id" @update:model-value="(v) => { open = v ? a.id : ''; read(a, v) }">
          <template #header><q-item-section><h3>{{ sec === 'production' ? `${i + 1}. ` : '' }}{{ L(a.name) }}</h3></q-item-section></template>
          <div class="body"><p class="read">{{ L(a.text) }}</p><p><b>{{ t('encyclopedia.tip') }}</b> {{ L(a.tip) }}</p></div>
        </q-expansion-item></q-list>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tech{display:grid;grid-template-columns:230px minmax(0,1fr);gap:clamp(20px,4vw,56px);margin-top:28px}
.tech nav{display:flex;flex-direction:column;align-self:start;position:sticky;top:84px}
.tech nav a{color:var(--ink);text-decoration:none;padding:8px 12px;border-inline-start:3px solid var(--line)}.tech nav a:hover{color:var(--accent)}.tech nav .on{border-color:var(--hot);font-weight:700}
.pc{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px;margin:20px 0}
.go{color:var(--accent);font-weight:600}
.gl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:22px 36px;margin:0}.gl dt{font-family:var(--font-display);font-size:1.15rem}.gl dt small{display:block;font-family:var(--font-ui);font-size:.9rem}.gl dd{margin:4px 0 0}
.arts{border-top:1px solid var(--line);margin-top:16px}.arts>*{border-bottom:1px solid var(--line);scroll-margin-top:80px}.body{padding:4px 16px 18px}
.pipe{list-style:none;display:flex;gap:4px;padding:0;margin:20px 0}.pipe li{flex:1;height:10px;background:var(--panel-2)}.pipe .on{background:var(--hot)}
@media(max-width:820px){.tech{grid-template-columns:minmax(0,1fr)}.tech nav{position:static;flex-direction:row;overflow-x:auto;padding-bottom:8px}.tech nav a{flex:none;border:0;border-bottom:3px solid var(--line)}}
</style>
