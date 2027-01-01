import { defineStore } from 'pinia'
import { CHAPTERS, START } from '@/data/chapters'
import { useAchievementStore } from './achievement'

const fresh = () => ({ scene: START, trust: { pavel: 0, nora: 0, collector: 0 }, flags: {}, clues: [], sketches: [], path: [], puzzles: {} })
export const SCENES = Object.fromEntries(CHAPTERS.flatMap((c) => c.scenes.map((s) => [s.id, { ...s, chapter: c.id }])))

export const useBookStore = defineStore('book', {
  state: () => ({ started: false, ...fresh(), endings: [], everSketches: [] }),
  persist: ['started', 'scene', 'trust', 'flags', 'clues', 'sketches', 'path', 'puzzles', 'endings', 'everSketches'],
  getters: {
    current: (s) => SCENES[s.scene] || SCENES[START],
    chapter() { return CHAPTERS.find((c) => c.id === this.current.chapter) },
    chapterIndex() { return CHAPTERS.findIndex((c) => c.id === this.current.chapter) },
    /** Is a choice available with the trust, clues and flags collected so far? */
    allowed: (s) => (need) => !need || ((!need.flag || s.flags[need.flag]) && (!need.not || !s.flags[need.not]) && (!need.clues || s.clues.length >= need.clues) && Object.entries(need.trust || {}).every(([k, v]) => s.trust[k] >= v)),
    reached: (s) => new Set([...s.path, s.scene].map((id) => SCENES[id]?.chapter))
  },
  actions: {
    start() { this.$patch({ started: true, ...fresh() }) },
    apply(effects) {
      const fx = effects || {}
      const a = useAchievementStore()
      for (const [k, v] of Object.entries(fx.trust || {})) this.trust[k] += v
      if (fx.flag) this.flags[fx.flag] = true
      if (fx.clue && !this.clues.includes(fx.clue)) { this.clues.push(fx.clue); a.record('clue', fx.clue, 6) }
      if (fx.sketch && !this.sketches.includes(fx.sketch)) {
        this.sketches.push(fx.sketch); a.record('sketch', fx.sketch, 8)
        if (!this.everSketches.includes(fx.sketch)) this.everSketches.push(fx.sketch)
      }
    },
    choose(choice) {
      const from = this.current
      this.apply(choice.fx)
      this.path.push(from.id)
      this.scene = choice.to
      this.enter(from.chapter)
    },
    enter(prevChapter) {
      const a = useAchievementStore(); const s = this.current
      this.apply(s.fx)
      a.record('scene', s.id, 4)
      if (prevChapter && s.chapter !== prevChapter) a.record('chapter', prevChapter, 30)
      if (s.ending) { a.record('ending', s.ending, 50); a.record('chapter', s.chapter, 30); if (!this.endings.includes(s.ending)) this.endings.push(s.ending) }
    },
    solve(id) { this.puzzles[id] = true; useAchievementStore().record('puzzle', id, 20) }
  }
})
