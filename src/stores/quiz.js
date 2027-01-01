import { defineStore } from 'pinia'
import { useAchievementStore } from './achievement'
export const useQuizStore = defineStore('quiz', {
  state: () => ({ best: {}, played: 0, correct: 0, answered: 0 }),
  persist: ['best', 'played', 'correct', 'answered'],
  actions: {
    finish(key, score, right, total) {
      this.played++; this.correct += right; this.answered += total
      const record = score > (this.best[key] || 0)
      if (record) this.best[key] = score
      const a = useAchievementStore()
      a.record('quiz', `${key}:${this.played}`, right * 4)
      if (right === total) a.record('perfect', key, 30)
      return record
    }
  }
})
