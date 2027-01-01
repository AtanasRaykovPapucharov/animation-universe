<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useQuasar } from 'quasar'
import { useLocalized } from '@/composables/useLocalized'
import { useBookStore } from '@/stores/book'
import { useAchievementStore } from '@/stores/achievement'
import { useAppStore } from '@/stores/app'
import { CHAPTERS } from '@/data/chapters'
import { CAST, CLUES, SKETCHES, ENDINGS } from '@/data/chapters/meta'
import { SETS, drawSketch } from '@/engine/sets'
import { resolve } from '@/services/catalog'
import { boing } from '@/services/audio'
import { load, save } from '@/services/storage'
import AnimStage from '@/components/animation/AnimStage.vue'
import StoryPuzzle from '@/components/story/StoryPuzzle.vue'
import DrawPad from '@/components/common/DrawPad.vue'
const { t, L } = useLocalized()
const $q = useQuasar()
const book = useBookStore(), prog = useAchievementStore(), app = useAppStore()
const notes = ref(false), top = ref(null)
const s = computed(() => book.current)
const solved = computed(() => !s.value.puzzle || book.puzzles[s.value.puzzle.id])
const paras = (x) => L(x).split('\n\n')
const frame24 = ref(load('frame24') || '')
watch(frame24, (v) => save('frame24', v))
const begin = () => { book.start(); book.enter() }
const restart = () => $q.dialog({ title: t('book.restartTitle'), message: t('book.restartText'), cancel: t('common.cancel'), ok: t('book.restart') }).onOk(begin)
const pick = async (c) => {
  if (!book.allowed(c.need)) return
  const had = book.sketches.length, clues = book.clues.length
  book.choose(c)
  if (app.sound) boing()
  if (book.sketches.length > had) $q.notify({ icon: 'draw', message: t('book.newSketch', { name: L(SKETCHES.find((x) => x.id === book.sketches.at(-1)).name) }) })
  if (book.clues.length > clues) $q.notify({ icon: 'search', message: t('book.newClue', { name: L(CLUES[book.clues.at(-1)]) }) })
  await nextTick(); top.value?.scrollIntoView({ block: 'start', behavior: 'smooth' })
}
const title = (c, w, h, f) => SETS.street(c, w, h, f)
// On the cinema ending the player's own frame is projected.
const showMine = computed(() => s.value.ending && frame24.value)
</script>

<template>
  <div ref="top">
    <section v-if="!book.started" class="cover">
      <anim-stage :draw="title" ratio="auto" class="bg" />
      <div class="wrap ct"><h1>{{ t('book.title') }}</h1><p class="sub">{{ t('book.subtitle') }}</p><p class="read">{{ t('book.blurb') }}</p><q-btn no-caps unelevated class="go" icon="auto_stories" :label="t('book.begin')" @click="begin" /><p class="small q-mt-md">{{ t('book.fiction') }}</p></div>
    </section>

    <div v-else class="wrap section">
      <div class="prog" :aria-label="t('book.chapters')"><div v-for="(c, i) in CHAPTERS" :key="c.id" :class="{ past: book.reached.has(c.id), now: c.id === book.chapter.id }"><span>{{ i + 1 }}</span></div></div>
      <div class="spread q-mt-md"><div><h1 class="ch">{{ L(book.chapter.title) }}</h1><p class="muted q-mb-none q-mt-xs">{{ L(book.chapter.place) }}</p></div>
        <div class="row-wrap"><q-btn no-caps flat class="btn-line" icon="menu_book" :label="t('book.notebook')" @click="notes = true" /><q-btn flat round icon="restart_alt" :aria-label="t('book.restart')" @click="restart"><q-tooltip>{{ t('book.restart') }}</q-tooltip></q-btn></div></div>

      <article :key="s.id" class="scene">
        <div class="pic"><anim-stage :draw="SETS[s.set]" :frames="960" ratio="16 / 9" :label="L(book.chapter.place)" /><figure v-if="showMine" class="mine"><img :src="frame24" :alt="t('book.yourFrame')"><figcaption>{{ t('book.yourFrame') }}</figcaption></figure></div>
        <div class="txt">
          <div class="read"><p v-for="(p, i) in paras(s.text)" :key="i">{{ p }}</p></div>
          <blockquote v-for="(q, i) in s.say || []" :key="i"><b>{{ L(CAST[q.who].name) }}</b><p class="read">{{ L(q.text) }}</p></blockquote>
          <story-puzzle v-if="s.puzzle" :key="s.puzzle.id" :type="s.puzzle.type" :solved="!!book.puzzles[s.puzzle.id]" @solved="book.solve(s.puzzle.id)" />
          <section v-if="s.draw" class="panel"><h3>{{ t('book.drawTitle') }}</h3><p class="q-mt-sm">{{ t('book.drawText') }}</p><draw-pad v-model="frame24" :upload="false" /></section>

          <div v-if="s.ending" class="panel end"><h2>{{ t('book.ending') }}: {{ L(ENDINGS[s.ending]) }}</h2><p class="q-mt-md">{{ t('book.endingText', { n: book.endings.length, all: Object.keys(ENDINGS).length }) }}</p><div class="row-wrap"><q-btn no-caps unelevated class="btn-main" icon="restart_alt" :label="t('book.again')" @click="restart" /><q-btn no-caps flat class="btn-line" to="/history" :label="t('book.real')" /></div></div>
          <div v-else class="choices" :class="{ wait: !solved }">
            <p v-if="!solved" class="muted">{{ t('book.solveFirst') }}</p>
            <button v-for="c in s.choices" v-else :key="c.to + c.text.en" type="button" :disabled="!book.allowed(c.need)" @click="pick(c)"><span>{{ L(c.text) }}</span><small v-if="!book.allowed(c.need)"><q-icon name="lock" /> {{ L(c.why) }}</small></button>
          </div>
        </div>
      </article>

      <aside v-if="s.fact" class="fact real"><b>{{ t('book.fact') }}</b>{{ L(s.fact.text) }} <router-link v-if="resolve(s.fact.ref)" :to="resolve(s.fact.ref).to">{{ L(resolve(s.fact.ref).title) }}</router-link></aside>
    </div>

    <q-dialog v-model="notes" position="right" maximized>
      <q-card class="nb"><div class="spread"><h2>{{ t('book.notebook') }}</h2><q-btn flat round icon="close" :aria-label="t('common.close')" @click="notes = false" /></div>
        <h3 class="q-mt-lg">{{ t('book.trust') }}</h3>
        <div v-for="(v, k) in book.trust" :key="k" class="tr"><span>{{ L(CAST[k].name) }}<small class="muted">{{ L(CAST[k].role) }}</small></span><q-linear-progress :value="Math.max(0.04, Math.min(1, (v + 2) / 8))" size="10px" rounded :aria-label="L(CAST[k].name)" /><b>{{ t(v >= 4 ? 'book.trust3' : v >= 2 ? 'book.trust2' : v >= 0 ? 'book.trust1' : 'book.trust0') }}</b></div>
        <h3 class="q-mt-lg">{{ t('book.clues') }} {{ book.clues.length }}/{{ Object.keys(CLUES).length }}</h3><ul><li v-for="c in book.clues" :key="c">{{ L(CLUES[c]) }}</li></ul>
        <h3 class="q-mt-lg">{{ t('book.sketches') }} {{ book.everSketches.length }}/{{ SKETCHES.length }}</h3>
        <div class="grid q-mt-md" style="--min:130px"><figure v-for="k in SKETCHES" :key="k.id"><anim-stage v-if="book.everSketches.includes(k.id)" :draw="(c, w, h, f) => drawSketch(c, w, h, k.pose, f)" ratio="1" /><div v-else class="un">?</div><figcaption class="small">{{ book.everSketches.includes(k.id) ? L(k.name) : t('book.unknown') }}</figcaption></figure></div>
        <h3 class="q-mt-lg">{{ t('book.endings') }} {{ book.endings.length }}/{{ Object.keys(ENDINGS).length }}</h3><ul><li v-for="(n, k) in ENDINGS" :key="k">{{ book.endings.includes(k) ? L(n) : t('book.unknown') }}</li></ul>
        <p class="muted small">{{ t('book.scenes', { n: prog.count('scene') }) }}</p>
      </q-card>
    </q-dialog>
  </div>
</template>

<style scoped>
.cover{position:relative;color:#f5eddc;background:#14163a;min-height:min(86vh,800px);display:flex;align-items:center}
.bg{position:absolute;inset:0}.bg :deep(canvas){height:100%;border-radius:0;position:absolute;inset:0}
.cover::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,22,58,.86),rgba(20,22,58,.55) 45%,transparent 75%)}.ct{position:relative;z-index:1;padding-block:60px}.ct h1{font-size:clamp(2.8rem,8vw,5.6rem);text-shadow:0 2px 30px #14163a}.sub{font-family:var(--font-display);font-size:1.5rem;margin:12px 0 22px;color:#e6bd6a}
.ct .read{max-width:46ch;text-shadow:0 0 12px #14163a,0 0 4px #14163a}.ct .small{max-width:52ch;text-shadow:0 0 8px #14163a}
.go{background:#e6bd6a!important;color:#14163a!important;min-height:50px;padding:10px 24px}
.prog{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}
.prog div{border-top:5px solid var(--line);padding-top:4px;font-size:.9rem;color:var(--ink-2)}.prog .past{border-color:var(--accent)}.prog .now{border-color:var(--hot);color:var(--ink);font-weight:700}
.ch{font-size:clamp(1.8rem,4vw,2.8rem)}
.scene{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:clamp(20px,4vw,52px);margin-top:28px;align-items:start}
.pic{position:sticky;top:84px}.mine{margin:12px 0 0;max-width:260px}.mine img{width:100%;display:block;border-radius:var(--r)}
.txt>*+*{margin-top:22px}
blockquote{margin:0;padding:0 0 0 20px;border-inline-start:1.5px solid var(--accent)}blockquote p{font-style:italic;margin:4px 0 0}
.choices{display:grid;gap:10px}
.choices button{text-align:start;font-family:var(--font-read);font-size:1.12rem;line-height:1.35;color:var(--ink);background:var(--panel);border:1.5px solid var(--line);border-radius:var(--r);padding:14px 18px;min-height:52px;cursor:pointer}
.choices button:hover:enabled{border-color:var(--accent);background:var(--panel-2)}.choices button:disabled{cursor:not-allowed;color:var(--ink-2)}.choices small{display:block;font-family:var(--font-ui);margin-top:4px}
.real{margin-top:36px;max-width:820px}
.nb{width:min(100vw,520px)!important;padding:24px;overflow:auto;height:100%}
.tr{display:grid;grid-template-columns:minmax(0,1.3fr) 1fr auto;gap:12px;align-items:center;margin-top:12px}.tr small{display:block}
.un{aspect-ratio:1;display:grid;place-items:center;background:var(--bg-2);border-radius:var(--r);font-family:var(--font-display);font-size:2rem;color:var(--ink-2)}
figure{margin:0}
@media(max-width:860px){.scene{grid-template-columns:minmax(0,1fr)}.pic{position:static}.tr{grid-template-columns:1fr auto}.tr .q-linear-progress{grid-column:1/-1;order:3}}
</style>
