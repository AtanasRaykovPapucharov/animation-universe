<script setup>
import { ref, computed, watch } from 'vue'
import { useLocalized } from '@/composables/useLocalized'
import { LESSONS, LEVELS } from '@/data/academy'
import { useAcademyStore } from '@/stores/academy'
import { shuffle } from '@/services/quizEngine'
import PrincipleStage from '@/components/animation/PrincipleStage.vue'
import RefChips from '@/components/common/RefChips.vue'
const props = defineProps({ id: { type: String, required: true } })
const { t, L } = useLocalized()
const ac = useAcademyStore()
const l = computed(() => LESSONS.find((x) => x.id === props.id))
const i = computed(() => LESSONS.indexOf(l.value))
const opts = ref([]), chosen = ref(null), tries = ref(0), note = ref('')
watch(l, (v) => { if (v) { opts.value = shuffle(v.q.options.map((text, n) => ({ text, ok: n === v.q.answer }))); chosen.value = null; tries.value = 0; note.value = ac.notes[v.id] || '' } }, { immediate: true })
const answer = (o) => { if (chosen.value?.ok) return; chosen.value = o; tries.value++; if (o.ok) ac.complete(l.value.id, tries.value === 1) }
</script>

<template>
  <div class="wrap section">
    <p><router-link to="/academy">{{ t('academy.all') }}</router-link></p>
    <article v-if="l" class="ls">
      <div class="tx"><p class="muted q-mb-xs">{{ L(LEVELS[l.level - 1].name) }}, {{ t('academy.lesson', { n: i + 1, all: LESSONS.length }) }}</p><h1>{{ L(l.name) }}</h1><p class="read q-mt-lg">{{ L(l.text) }}</p><ul class="read"><li v-for="p in l.points" :key="p.en">{{ L(p) }}</li></ul></div>
      <div v-if="l.demo"><principle-stage :id="l.demo" :key="l.id" compare sliders ratio="4 / 3" /></div>
      <section class="panel"><h3>{{ t('academy.task') }}</h3><p class="read q-mt-sm">{{ L(l.task) }}</p><q-input v-model="note" outlined autogrow type="textarea" :label="t('academy.note')" @update:model-value="(v) => { ac.notes[l.id] = v }" /></section>
      <section class="panel"><h3>{{ t('academy.check') }}</h3><p class="read q-mt-sm">{{ L(l.q.ask) }}</p>
        <div class="op"><button v-for="o in opts" :key="o.text.en" type="button" :class="{ good: chosen && o.ok && chosen.ok, bad: chosen === o && !o.ok }" @click="answer(o)">{{ L(o.text) }}</button></div>
        <p v-if="chosen" aria-live="polite" class="q-mt-md q-mb-none"><b>{{ t(chosen.ok ? 'quiz.right' : 'quiz.tryAgain') }}</b> <template v-if="chosen.ok">{{ L(l.q.why) }}</template></p></section>
      <section class="wide"><h3 class="q-mb-md">{{ t('academy.deeper') }}</h3><ref-chips :refs="l.refs" /></section>
      <div class="wide spread"><q-btn no-caps flat class="btn-line" icon="arrow_back" :disable="!i" :label="t('common.prev')" :to="i ? `/academy/${LESSONS[i - 1].id}` : undefined" /><span v-if="ac.done[l.id]" class="muted"><q-icon name="check_circle" /> {{ t('academy.done') }}</span><q-btn no-caps unelevated class="btn-main" icon-right="arrow_forward" :disable="i === LESSONS.length - 1" :label="t('academy.nextLesson')" :to="i < LESSONS.length - 1 ? `/academy/${LESSONS[i + 1].id}` : undefined" /></div>
    </article>
    <div v-else class="panel"><h2>{{ t('notFound.title') }}</h2></div>
  </div>
</template>

<style scoped>
.ls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(20px,4vw,48px);align-items:start}.wide{grid-column:1/-1}
ul{padding-inline-start:22px}
.op{display:grid;gap:8px}.op button{text-align:start;background:none;border:1.5px solid var(--line);border-radius:var(--r);padding:12px 16px;color:var(--ink);cursor:pointer;min-height:48px}.op button:hover{border-color:var(--accent)}
.good{background:var(--accent)!important;color:var(--accent-ink)!important}.bad{border-color:var(--hot)!important;color:var(--hot)!important}
@media(max-width:860px){.ls{grid-template-columns:minmax(0,1fr)}}
</style>
