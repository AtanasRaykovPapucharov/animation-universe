import { defineStore } from 'pinia'
import { LEVELS, LESSONS } from '@/data/academy'
import { useAchievementStore } from './achievement'
export const useAcademyStore = defineStore('academy', {
  state: () => ({ done: {}, notes: {} }),
  persist: ['done', 'notes'],
  getters: {
    levelProgress: (s) => (lv) => { const l = LESSONS.filter((x) => x.level === lv); return l.filter((x) => s.done[x.id]).length / l.length },
    total: (s) => Object.keys(s.done).length,
    next: (s) => LESSONS.find((l) => !s.done[l.id]) || LESSONS[0]
  },
  actions: {
    complete(id, firstTry) {
      if (!this.done[id]) this.done[id] = { at: Date.now(), firstTry }
      const a = useAchievementStore()
      a.record('lesson', id, firstTry ? 20 : 14)
      for (const lv of LEVELS) if (this.levelProgress(lv.id) === 1) a.record('level', lv.id, 60)
    }
  }
})
