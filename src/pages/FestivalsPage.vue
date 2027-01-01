<script setup>
import { computed, watch, ref, nextTick } from 'vue'
import { useLocalized } from '@/composables/useLocalized'
import { FESTIVALS, OSCARS } from '@/data/world/festivals'
import { FILMS } from '@/data/films'
import { countryName, cityName } from '@/services/catalog'
import { useAchievementStore } from '@/stores/achievement'
import { useCollectionStore } from '@/stores/collection'
import { SETS } from '@/engine/sets'
import ModuleHead from '@/components/common/ModuleHead.vue'
import RefChips from '@/components/common/RefChips.vue'
import SaveBar from '@/components/common/SaveBar.vue'
import { commons } from '@/services/links'
const props = defineProps({ id: { type: String, default: '' } })
const { t, L } = useLocalized()
const f = computed(() => FESTIVALS.find((x) => x.id === props.id) || FESTIVALS[0])
const kind = ref('')
const list = computed(() => FESTIVALS.filter((x) => !kind.value || x.kind === kind.value).sort((a, b) => a.year - b.year))
const prized = FILMS.filter((x) => x.awards).sort((a, b) => a.year - b.year)
const box = ref(null)
watch(() => props.id, async (id) => { if (id) { useAchievementStore().record('festival', id, 4); useCollectionStore().visit('festival:' + id); await nextTick(); box.value?.scrollIntoView({ block: 'start' }) } }, { immediate: true })
</script>

<template>
  <div>
    <module-head :title="t('festivals.title')" :lead="t('festivals.lead')" bg="#8a3a4c" :draw="SETS.cinema" />
    <div class="wrap section">
      <div class="row-wrap"><button v-for="k in ['', 'festival', 'award']" :key="k" type="button" class="chip" :aria-pressed="kind === k" @click="kind = k">{{ t(`festivals.k${k}`) }}</button></div>
      <div class="two">
        <nav :aria-label="t('festivals.title')"><router-link v-for="x in list" :key="x.id" :to="`/festivals/${x.id}`" :class="{ on: x.id === f.id }"><b>{{ x.year }}</b><span>{{ L({ bg: x.bg, en: x.name }) }}<small class="muted">{{ L(cityName(x.city)) }}</small></span></router-link></nav>
        <article ref="box" :key="f.id"><h2>{{ L({ bg: f.bg, en: f.name }) }}</h2><p class="muted q-mt-sm">{{ L(cityName(f.city)) }}, {{ L(countryName(f.country)) }}</p><p class="read q-mt-md">{{ L(f.history) }}</p>
          <dl class="facts"><dt>{{ t('field.founded') }}</dt><dd>{{ f.year }}</dd><dt>{{ t('festivals.categories') }}</dt><dd>{{ L(f.categories) }}</dd></dl>
          <div v-if="f.winners.length" class="q-mt-lg"><h3 class="q-mb-sm">{{ t('festivals.winners') }}</h3><ref-chips :refs="f.winners" /></div>
          <div class="row-wrap q-mt-lg"><a class="chip" :href="f.site" target="_blank" rel="noopener"><q-icon name="open_in_new" />{{ t('source.official') }}</a><a class="chip" :href="commons(f.name)" target="_blank" rel="noopener">{{ t('festivals.photos') }}</a><router-link class="chip" :to="`/map/${f.country}`">{{ t('festivals.onMap') }}</router-link></div>
          <div class="q-mt-xl"><save-bar :ref-key="`festival:${f.id}`" /></div>
        </article>
      </div>
      <section class="q-mt-xl"><h2>{{ t('festivals.oscars') }}</h2><p class="read q-mt-md">{{ t('festivals.oscarsText') }}</p><ol class="os"><li v-for="o in OSCARS" :key="o.year"><b>{{ o.year }}</b><router-link v-if="o.ref" :to="`/films/${o.ref}`">{{ o.title }}</router-link><span v-else>{{ o.title }}</span></li></ol></section>
      <section class="q-mt-xl"><h2>{{ t('festivals.timeline') }}</h2><ol class="tl"><li v-for="x in prized" :key="x.id"><b>{{ x.year }}</b><div><router-link :to="`/films/${x.id}`">{{ L({ bg: x.bg, en: x.en }) }}</router-link><span class="muted">{{ x.awards.map((a) => L(a)).join('; ') }}</span></div></li></ol></section>
    </div>
  </div>
</template>

<style scoped>
.two{display:grid;grid-template-columns:minmax(240px,1fr) minmax(0,1.5fr);gap:clamp(20px,5vw,64px);margin-top:24px;align-items:start}
nav a{display:grid;grid-template-columns:62px 1fr;padding:12px 8px;color:var(--ink);text-decoration:none;border-bottom:1px solid var(--line);line-height:1.25}nav a:hover{background:var(--panel)}nav .on{background:var(--panel-2)}nav b,.os b,.tl b{font-family:var(--font-display);font-weight:400;color:var(--accent)}nav small{display:block}
article{scroll-margin-top:84px}
.os{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:0 28px}.os li{display:grid;grid-template-columns:58px 1fr;padding:9px 0;border-bottom:1px solid var(--line)}
.tl{list-style:none;padding:0;margin-top:20px}.tl li{display:grid;grid-template-columns:70px 1fr;padding:10px 0;border-bottom:1px solid var(--line)}.tl span{display:block}
@media(max-width:820px){.two{grid-template-columns:minmax(0,1fr)}}
</style>
