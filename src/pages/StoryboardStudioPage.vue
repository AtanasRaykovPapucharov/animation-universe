<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useQuasar } from 'quasar'
import { useLocalized } from '@/composables/useLocalized'
import { useStoryboardStore } from '@/stores/storyboard'
import { TEMPLATES, SHOTS, ANGLES, MOVES, TRANSITIONS, ratioOf } from '@/data/storyboardTemplates'
import { STORY_BRIEFS } from '@/data/discover'
import { drawShot } from '@/engine/shots'
import { storyboardPages, pagesToPdf, pagesToPng } from '@/services/exporters'
import { saveFile, safeName } from '@/services/download'
import { useAchievementStore } from '@/stores/achievement'
import { localDay } from '@/services/daily'
import { ERAS } from '@/engine/styles'
import DrawPad from '@/components/common/DrawPad.vue'
import ModuleHead from '@/components/common/ModuleHead.vue'
import PanelThumb from '@/components/storyboard/PanelThumb.vue'
const { t, L } = useLocalized()
const $q = useQuasar()
const sb = useStoryboardStore()
const proj = computed(() => sb.current)
const title = ref(''), tpl = ref('short'), making = ref(false), err = ref(''), busy = ref(false)
const brief = ref(L(STORY_BRIEFS[new Date().getDate() % STORY_BRIEFS.length]))
const create = () => {
  if (title.value.trim().length < 2) { err.value = t('board.titleRule'); return }
  const T = TEMPLATES.find((x) => x.id === tpl.value)
  sb.create(title.value.trim(), { ...T, scenes: T.scenes.map((s) => ({ title: L(s.title), panels: s.panels.map((p) => ({ ...p, action: L(p.action) })) })) })
  title.value = ''; err.value = ''; making.value = false
}
const del = (p) => $q.dialog({ title: t('board.deleteTitle', { name: p.title }), message: t('common.cantUndo'), cancel: t('common.cancel'), ok: { label: t('common.delete'), color: 'negative' } }).onOk(() => sb.remove(p.id))
// panel editor
const sel = ref(null)
const scene = computed(() => proj.value?.scenes.find((s) => s.panels.some((p) => p.id === sel.value)))
const panel = computed(() => scene.value?.panels.find((p) => p.id === sel.value))
const editing = computed({ get: () => !!panel.value, set: (v) => { if (!v) sel.value = null } })
const guideFor = computed(() => { const { shot, angle, move } = panel.value || {}; return (c, w, h) => drawShot(c, w, h, { shot, angle, move }) })
const opt = (kind, list) => list.map((v) => ({ value: v, label: t(`${kind}.${v}`) }))
const all = computed(() => proj.value?.scenes.flatMap((s) => s.panels.map((p) => ({ p, s }))) || [])
const length = computed(() => all.value.reduce((n, x) => n + (+x.p.duration || 0), 0))
watch(panel, () => sb.touch(), { deep: true })
watch(() => panel.value?.image, (v) => { if (v) useAchievementStore().record('challenge', 'draw-' + localDay(), 10) })
const near = (d) => { const i = all.value.findIndex((x) => x.p.id === sel.value) + d; if (all.value[i]) sel.value = all.value[i].p.id }
const shift = (s, i, d) => {
  const si = proj.value.scenes.indexOf(s)
  if (i + d >= 0 && i + d < s.panels.length) return sb.movePanel(s, i, s, i + d)
  const o = proj.value.scenes[si + d]; if (o) sb.movePanel(s, i, o, d > 0 ? 0 : o.panels.length)
}
const delPanel = (s, i) => { const [p] = s.panels.splice(i, 1); if (sel.value === p.id) sel.value = null; $q.notify({ message: t('board.panelDeleted'), actions: [{ label: t('common.undo'), color: 'amber', handler: () => s.panels.splice(i, 0, p) }] }) }
const moveScene = (i, d) => { const a = proj.value.scenes; if (a[i + d]) [a[i], a[i + d]] = [a[i + d], a[i]] }
const delScene = (i) => $q.dialog({ title: t('board.sceneDelete'), message: t('common.cantUndo'), cancel: t('common.cancel'), ok: { label: t('common.delete'), color: 'negative' } }).onOk(() => proj.value.scenes.splice(i, 1))
// drag and drop (mouse); the arrow buttons do the same by keyboard and touch
const drag = ref(null)
const drop = (s, i) => { if (drag.value) { const { s: from, i: a } = drag.value; sb.movePanel(from, a, s, from === s && a < i ? i - 1 : i) } drag.value = null }
// animatic
const play = ref(false), at = ref(0), fill = ref(0); let raf = 0, t0 = 0
const run = (ts) => { const x = all.value[at.value]; if (!x || !play.value) return; fill.value = Math.min(1, (ts - t0) / 1000 / Math.max(0.2, +x.p.duration)); if (fill.value >= 1) { if (at.value + 1 < all.value.length) { at.value++; t0 = ts; fill.value = 0 } else return } raf = requestAnimationFrame(run) }
const animatic = (from = 0) => { at.value = from; fill.value = 0; play.value = true; cancelAnimationFrame(raf); t0 = performance.now(); raf = requestAnimationFrame(run) }
watch(play, (v) => { if (!v) cancelAnimationFrame(raf) }); onBeforeUnmount(() => cancelAnimationFrame(raf))
const exportAs = async (kind) => {
  busy.value = true
  try {
    const pages = await storyboardPages(proj.value, (k, v) => t(`${k}.${v}`))
    await saveFile(`${safeName(proj.value.title)}.${kind}`, kind === 'pdf' ? await pagesToPdf(pages) : await pagesToPng(pages))
    $q.notify({ type: 'positive', message: t('notify.exported') })
  } catch { $q.notify({ type: 'negative', message: t('notify.exportFailed') }) } finally { busy.value = false }
}
</script>

<template>
  <div>
    <template v-if="!proj">
      <module-head :title="t('board.title')" :lead="t('board.lead')" bg="#1f5a66" :draw="ERAS[3].draw"><q-btn no-caps unelevated class="new" icon="add" :label="t('board.new')" @click="making = true" /></module-head>
      <div class="wrap section">
        <div v-if="sb.projects.length" class="grid" style="--min:280px"><article v-for="p in sb.projects" :key="p.id" class="panel"><button type="button" class="tile" @click="sb.currentId = p.id"><panel-thumb :panel="p.scenes[0]?.panels[0]" :ratio="ratioOf(p.ratio)" /><h3 class="q-mt-md">{{ p.title }}</h3><p class="muted q-mb-none">{{ t('board.meta', { s: p.scenes.length, p: p.scenes.reduce((n, s) => n + s.panels.length, 0) }) }}</p></button><q-btn flat dense no-caps icon="delete_outline" :label="t('common.delete')" @click="del(p)" /></article></div>
        <div v-else class="panel"><h2>{{ t('board.emptyTitle') }}</h2><p class="read q-mt-md">{{ t('board.empty') }}</p><q-btn no-caps unelevated class="btn-main" icon="add" :label="t('board.new')" @click="making = true" /></div>
        <section class="q-mt-xl"><h2>{{ t('board.challenge') }}</h2><p class="read q-mt-md">{{ brief }}</p><div class="row-wrap"><q-btn no-caps flat class="btn-line" icon="casino" :label="t('board.another')" @click="brief = L(STORY_BRIEFS[Math.floor(Math.random() * STORY_BRIEFS.length)])" /><q-btn no-caps unelevated class="btn-main" :label="t('board.take')" @click="title = brief.slice(0, 60); making = true" /></div></section>
      </div>
    </template>

    <div v-else class="wrap section">
      <div class="spread"><div class="ti"><button type="button" class="linkish" @click="sb.currentId = ''">{{ t('board.all') }}</button><input v-model="proj.title" class="h1" :aria-label="t('board.name')" maxlength="80"><p class="muted q-mb-none">{{ t('board.meta', { s: proj.scenes.length, p: all.length }) }}, {{ t('board.length', { s: length.toFixed(1) }) }}</p></div>
        <div class="row-wrap"><q-btn no-caps unelevated class="btn-main" icon="play_arrow" :disable="!all.length" :label="t('board.animatic')" @click="animatic(0)" /><q-btn-dropdown no-caps flat class="btn-line" icon="download" :loading="busy" :label="t('board.export')"><q-list><q-item v-close-popup clickable @click="exportAs('pdf')"><q-item-section>PDF</q-item-section></q-item><q-item v-close-popup clickable @click="exportAs('png')"><q-item-section>PNG</q-item-section></q-item></q-list></q-btn-dropdown></div></div>

      <section v-for="(s, si) in proj.scenes" :key="s.id" class="sc">
        <div class="sh"><b>{{ si + 1 }}</b><input v-model="s.title" :aria-label="t('board.sceneName')" maxlength="60"><q-btn flat round dense icon="arrow_upward" :disable="!si" :aria-label="t('board.sceneUp')" @click="moveScene(si, -1)" /><q-btn flat round dense icon="arrow_downward" :disable="si === proj.scenes.length - 1" :aria-label="t('board.sceneDown')" @click="moveScene(si, 1)" /><q-btn flat round dense icon="delete_outline" :aria-label="t('board.sceneDelete')" @click="delScene(si)" /></div>
        <div class="grid" style="--min:230px" @dragover.prevent @drop.prevent="drop(s, s.panels.length)">
          <article v-for="(p, i) in s.panels" :key="p.id" class="pn" draggable="true" :class="{ dr: drag?.s === s && drag.i === i }" @dragstart="drag = { s, i }" @dragend="drag = null" @dragover.prevent @drop.stop.prevent="drop(s, i)">
            <button type="button" class="tile" :aria-label="t('board.edit', { n: `${si + 1}.${i + 1}` })" @click="sel = p.id"><panel-thumb :panel="p" :ratio="ratioOf(proj.ratio)" /><span class="nm"><b>{{ si + 1 }}.{{ i + 1 }}</b><span>{{ t(`shot.${p.shot}`) }}</span><span class="muted">{{ p.duration }} s</span></span><span v-if="p.action" class="ac">{{ p.action }}</span><em v-if="p.dialogue">„{{ p.dialogue }}“</em></button>
            <div class="bt"><q-btn flat round dense icon="chevron_left" :aria-label="t('board.left')" :disable="!si && !i" @click="shift(s, i, -1)" /><q-btn flat round dense icon="chevron_right" :aria-label="t('board.right')" :disable="si === proj.scenes.length - 1 && i === s.panels.length - 1" @click="shift(s, i, 1)" /><q-btn flat round dense icon="content_copy" :aria-label="t('board.duplicate')" @click="sb.duplicatePanel(s, i)" /><q-btn flat round dense icon="delete_outline" :aria-label="t('board.panelDelete')" @click="delPanel(s, i)" /></div>
          </article>
          <button type="button" class="add" @click="sel = sb.addPanel(s).id"><q-icon name="add" size="30px" />{{ t('board.addPanel') }}</button>
        </div>
      </section>
      <q-btn no-caps flat class="btn-line q-mt-lg" icon="add" :label="t('board.addScene')" @click="sb.addScene(t('board.sceneN', { n: proj.scenes.length + 1 }))" />
    </div>

    <q-dialog v-model="making"><q-card class="mk"><h2>{{ t('board.new') }}</h2><q-input v-model="title" autofocus outlined class="q-mt-md" maxlength="80" :label="t('board.name')" :error="!!err" :error-message="err" @keyup.enter="create" @update:model-value="err = ''" /><div class="grid" style="--min:190px"><button v-for="x in TEMPLATES" :key="x.id" type="button" class="tp" :class="{ on: tpl === x.id }" :aria-pressed="tpl === x.id" @click="tpl = x.id"><q-icon :name="x.icon" size="24px" /><b>{{ L(x.name) }}</b><span>{{ L(x.about) }}, {{ x.ratio }}</span></button></div><div class="row-wrap q-mt-lg"><q-btn no-caps unelevated class="btn-main" :label="t('common.create')" @click="create" /><q-btn v-close-popup no-caps flat :label="t('common.cancel')" /></div></q-card></q-dialog>

    <q-dialog v-model="editing" position="right" maximized><q-card v-if="panel" class="ed">
      <div class="spread"><h2>{{ t('board.panelOf', { n: all.findIndex((x) => x.p.id === sel) + 1, all: all.length }) }}</h2><div><q-btn flat round icon="chevron_left" :aria-label="t('common.prev')" @click="near(-1)" /><q-btn flat round icon="chevron_right" :aria-label="t('common.next')" @click="near(1)" /><q-btn flat round icon="close" :aria-label="t('common.close')" @click="sel = null" /></div></div>
      <draw-pad :key="panel.id" v-model="panel.image" :ratio="ratioOf(proj.ratio)" :width="560" :under="guideFor" />
      <div class="two"><q-select v-model="panel.shot" outlined emit-value map-options :options="opt('shot', SHOTS)" :label="t('board.shot')" /><q-select v-model="panel.angle" outlined emit-value map-options :options="opt('angle', ANGLES)" :label="t('board.angle')" /><q-select v-model="panel.move" outlined emit-value map-options :options="opt('move', MOVES)" :label="t('board.move')" /><q-select v-model="panel.transition" outlined emit-value map-options :options="opt('transition', TRANSITIONS)" :label="t('board.transition')" /></div>
      <p class="small muted q-mb-none">{{ t(`shotHint.${panel.shot}`) }}</p>
      <q-input v-model.number="panel.duration" outlined type="number" min="0.2" max="60" step="0.5" :label="t('board.duration')" :rules="[(v) => (v >= 0.2 && v <= 60) || t('board.durationRule')]" :hint="t('board.frames', { n: Math.round((+panel.duration || 0) * 24) })" />
      <q-input v-model="panel.action" outlined autogrow :label="t('board.action')" maxlength="400" /><q-input v-model="panel.dialogue" outlined autogrow :label="t('board.dialogue')" maxlength="300" /><q-input v-model="panel.camera" outlined autogrow :label="t('board.camera')" maxlength="200" /><q-input v-model="panel.note" outlined autogrow :label="t('board.note')" maxlength="400" />
    </q-card></q-dialog>

    <q-dialog v-model="play" maximized><div class="an" @click.self="play = false"><div v-if="all[at]" class="anb"><panel-thumb :panel="all[at].p" :ratio="ratioOf(proj.ratio)" /><div class="pg"><i :style="{ width: `${(at + fill) / all.length * 100}%` }" /></div><p class="cap">{{ all[at].p.dialogue || all[at].p.action }}</p><div class="row-wrap"><q-btn round flat icon="replay" :aria-label="t('board.replay')" @click="animatic(0)" /><span>{{ at + 1 }}/{{ all.length }}</span><q-space /><q-btn no-caps flat icon="close" :label="t('common.close')" @click="play = false" /></div></div></div></q-dialog>
  </div>
</template>

<style scoped>
.new{background:#e6bd6a!important;color:#14163a!important;min-height:48px;padding:10px 20px}
.ti{flex:1 1 320px;min-width:0}.h1,.sh input{background:none;border:0;border-bottom:1.5px dashed transparent;color:var(--ink);font-family:var(--font-display);width:100%;padding:2px 0}.h1{font-size:clamp(1.8rem,4vw,3rem)}.h1:hover,.h1:focus,.sh input:hover,.sh input:focus{border-color:var(--ink-2)}
.sc{margin-top:36px}.sh{display:flex;align-items:center;gap:8px;margin-bottom:14px;border-top:3px solid var(--accent);padding-top:10px}.sh b{font-family:var(--font-display);font-weight:400;font-size:1.5rem;color:var(--accent)}.sh input{font-size:1.4rem}
.pn{background:var(--panel);border-radius:var(--r);padding:10px;cursor:grab}.dr{opacity:.4}
.nm{display:flex;gap:10px;margin-top:8px}.nm .muted{margin-inline-start:auto}.ac,em{display:block;font-size:.98rem;line-height:1.35;margin-top:4px;overflow-wrap:anywhere}em{font-family:var(--font-read)}
.bt{display:flex;justify-content:flex-end;gap:2px;margin-top:4px}
.add{min-height:170px;border:2px dashed var(--line);border-radius:var(--r);background:none;color:var(--ink);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}.add:hover{border-color:var(--accent);color:var(--accent)}
.mk{padding:24px;width:min(94vw,720px)}.tp{text-align:start;background:none;border:2px solid var(--line);border-radius:var(--r);padding:12px;color:var(--ink);cursor:pointer;display:flex;flex-direction:column;gap:4px;line-height:1.3}.tp.on{border-color:var(--accent);background:var(--panel-2)}.tp span{color:var(--ink-2);font-size:.95rem}
.ed{width:min(100vw,620px)!important;padding:20px;overflow:auto;height:100%;display:grid;gap:14px;align-content:start}.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.an{background:#0b0c22;color:#f5eddc;display:grid;place-items:center;padding:16px}.anb{width:min(100%,1100px)}.pg{height:6px;background:#2a2b6b;margin-top:12px}.pg i{display:block;height:100%;background:#e6bd6a}.cap{font-family:var(--font-read);font-size:1.35rem;min-height:3.2em;margin:14px auto;text-align:center}
</style>
