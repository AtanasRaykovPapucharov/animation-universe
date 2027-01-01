<script setup>
import { ref, computed, watch } from 'vue'
import { useLocalized } from '@/composables/useLocalized'
import { QUIZ_CATS } from '@/data/quizzes'
import { buildRound } from '@/services/quizEngine'
import { useQuizStore } from '@/stores/quiz'
import { useAchievementStore } from '@/stores/achievement'
import { localDay } from '@/services/daily'
import { SAMPLES } from '@/engine/styles'
import { click } from '@/services/audio'
import { DEMOS } from '@/engine/principles'
import ModuleHead from '@/components/common/ModuleHead.vue'
import AnimStage from '@/components/animation/AnimStage.vue'
import PrincipleStage from '@/components/animation/PrincipleStage.vue'
import SequencePuzzle from '@/components/story/SequencePuzzle.vue'
import RefChips from '@/components/common/RefChips.vue'
const props = defineProps({ cat: { type: String, default: '' } })
const { t, L } = useLocalized()
const store = useQuizStore()
const round = ref([]), n = ref(0), picked = ref(null), score = ref(0), right = ref(0), streak = ref(0), cat = ref(''), over = ref(false), record = ref(false), log = ref([])
const q = computed(() => round.value[n.value])
const start = (c) => { cat.value = c; round.value = buildRound(c); n.value = score.value = right.value = streak.value = 0; picked.value = null; over.value = record.value = false; log.value = []; window.scrollTo({ top: 0 }) }
const settle = (ok) => { if (ok) { right.value++; streak.value++; score.value += q.value.level * 10 + Math.min(20, (streak.value - 1) * 5) } else streak.value = 0; log.value.push(ok) }
const answer = (o) => { if (picked.value) return; picked.value = o; settle(o.right) }
const solved = () => { if (!picked.value) { picked.value = { right: true }; settle(true) } }
const skip = () => { picked.value = { right: false }; settle(false) }
const next = () => { if (n.value + 1 < round.value.length) { n.value++; picked.value = null } else { over.value = true; record.value = store.finish(cat.value, score.value, right.value, round.value.length); useAchievementStore().record('challenge', 'quiz-' + localDay(), 10) } }
const hear = () => { click(0.05); click(0.05 + q.value.audio / 24) }
watch(() => props.cat, (c) => { if (c === 'mix' || QUIZ_CATS.some((x) => x.id === c)) start(c) }, { immediate: true })
const draw = (c, w, h, f) => DEMOS.exaggeration.draw(c, w, h, f % 60, { amount: 1.3 })
</script>

<template>
  <div>
    <template v-if="!round.length">
      <module-head :title="t('quiz.title')" :lead="t('quiz.lead')" bg="#f2755c" ink="#14163a" :draw="draw" :frames="60"><q-btn no-caps unelevated class="mx" icon="shuffle" :label="t('quiz.mix')" @click="start('mix')" /><p v-if="store.best.mix" class="small q-mt-md">{{ t('quiz.best', { n: store.best.mix }) }}</p></module-head>
      <div class="wrap section"><div class="grid" style="--min:230px"><button v-for="c in QUIZ_CATS" :key="c.id" type="button" class="tile panel ct" @click="start(c.id)"><q-icon :name="c.icon" size="32px" /><b>{{ L(c.name) }}</b><span class="muted">{{ store.best[c.id] ? t('quiz.best', { n: store.best[c.id] }) : t('quiz.new') }}</span></button></div>
        <p v-if="store.answered" class="muted q-mt-lg">{{ t('quiz.total', { r: store.correct, a: store.answered }) }}</p></div>
    </template>
    <div v-else class="wrap section narrow">
      <template v-if="!over">
        <div class="spread"><p class="q-mb-none">{{ t('quiz.question', { n: n + 1, all: round.length }) }}, {{ t(`quiz.level${q.level}`) }}</p><p class="q-mb-none sc">{{ t('quiz.points', { n: score }) }}<template v-if="streak > 1">, {{ t('quiz.streak', { n: streak }) }}</template></p></div>
        <div class="dots" aria-hidden="true"><i v-for="(x, k) in round" :key="k" :class="{ now: k === n, yes: log[k] === true, no: log[k] === false }" /></div>
        <h1 class="ask">{{ L(q.ask) }}</h1>
        <div :key="n">
          <principle-stage v-if="q.demo" :id="q.demo" compare quiet :controls="false" ratio="16 / 8" class="q-mb-lg" />
          <anim-stage v-if="q.sample" :draw="SAMPLES[q.sample]" ratio="16 / 8" class="q-mb-lg" />
          <q-btn v-if="q.audio" no-caps unelevated class="btn-main q-mb-lg" icon="volume_up" :label="t('quiz.listen')" @click="hear" />
          <sequence-puzzle v-if="q.sequence" @solved="solved" />
          <div v-else class="op"><button v-for="o in q.options" :key="o.text.en" type="button" :disabled="!!picked" :class="{ good: picked && o.right, bad: picked === o && !o.right }" @click="answer(o)"><q-icon v-if="picked && o.right" name="check" /><q-icon v-if="picked === o && !o.right" name="close" />{{ L(o.text) }}</button></div>
          <q-btn v-if="q.sequence && !picked" flat no-caps :label="t('puzzle.skip')" @click="skip" />
        </div>
        <section v-if="picked" class="fact q-mt-lg" aria-live="polite"><b>{{ t(picked.right ? 'quiz.right' : 'quiz.wrong') }}</b><p>{{ L(q.why) }}</p><ref-chips v-if="q.ref" :refs="[q.ref]" /></section>
        <div class="spread q-mt-lg"><q-btn flat no-caps :label="t('quiz.leave')" @click="round = []" /><q-btn v-if="picked" no-caps unelevated class="btn-main" icon-right="arrow_forward" :label="t(n + 1 < round.length ? 'quiz.next' : 'quiz.finish')" @click="next" /></div>
      </template>
      <section v-else class="fin"><h1>{{ t('quiz.result', { r: right, a: round.length }) }}</h1><p class="big">{{ t('quiz.points', { n: score }) }}</p><p class="read">{{ t(right === round.length ? 'quiz.perfect' : right >= round.length / 2 ? 'quiz.good' : 'quiz.low') }}</p><p v-if="record"><b>{{ t('quiz.record') }}</b></p><div class="row-wrap"><q-btn no-caps unelevated class="btn-main" icon="replay" :label="t('quiz.again')" @click="start(cat)" /><q-btn no-caps flat class="btn-line" :label="t('quiz.other')" @click="round = []" /></div></section>
    </div>
  </div>
</template>

<style scoped>
.mx{background:#14163a!important;color:#f5eddc!important;min-height:48px;padding:10px 20px}
.ct{display:flex;flex-direction:column;gap:6px;min-height:150px}.ct b{font-family:var(--font-display);font-weight:400;font-size:1.25rem;margin-top:auto}.ct:hover{background:var(--panel-2)}
.narrow{max-width:900px}.sc{font-family:var(--font-display);color:var(--accent);font-size:1.2rem}
.dots{display:flex;gap:6px;margin:14px 0 28px}.dots i{flex:1;height:8px;background:var(--panel-2);border-radius:2px}.dots .now{background:var(--ink)}.dots .yes{background:var(--accent)}.dots .no{background:var(--hot)}
.ask{font-size:clamp(1.5rem,3.4vw,2.3rem);line-height:1.2;margin-bottom:26px}
.op{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px}.op button{text-align:start;font-size:1.1rem;background:var(--panel);color:var(--ink);border:2px solid var(--line);border-radius:var(--r);padding:14px 18px;min-height:58px;cursor:pointer}.op button:hover:enabled{border-color:var(--accent)}.op button:disabled{cursor:default}
.good{background:var(--accent)!important;color:var(--accent-ink)!important;border-color:var(--accent)!important}.bad{border-color:var(--hot)!important;color:var(--hot)!important}
.big{font-family:var(--font-display);font-size:3rem;color:var(--accent);margin:14px 0}
</style>
