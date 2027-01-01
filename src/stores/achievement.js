import { defineStore } from 'pinia'
import { Notify } from 'quasar'
import { ACHIEVEMENTS, RANKS } from '@/data/achievements'
import { i18n } from '@/i18n'
import { localDay, yesterday } from '@/services/daily'

/**
 * Progress is a set of unique things done per metric, so XP can't be farmed by repeating a click.
 * record('film', 'akira', 5) → counted once, +5 XP, achievements re-checked.
 */
export const useAchievementStore = defineStore('achievement', {
  state: () => ({ xp: 0, done: {}, unlocked: {}, streak: 0, lastDay: '' }),
  persist: ['xp', 'done', 'unlocked', 'streak', 'lastDay'],
  getters: {
    count: (s) => (metric) => (s.done[metric] || []).length,
    has: (s) => (metric, id) => (s.done[metric] || []).includes(id),
    rankIndex: (s) => RANKS.reduce((best, r, i) => (s.xp >= r.xp ? i : best), 0),
    rank() { return RANKS[this.rankIndex] },
    nextRank() { return RANKS[this.rankIndex + 1] || null },
    rankProgress() { const n = this.nextRank; return n ? (this.xp - this.rank.xp) / (n.xp - this.rank.xp) : 1 },
    progressOf() { return (a) => Math.min(1, this.count(a.metric) / a.goal) }
  },
  actions: {
    record(metric, id, xp = 0) {
      const list = this.done[metric] || (this.done[metric] = [])
      if (list.includes(id)) return false
      const before = this.rankIndex
      list.push(id)
      this.xp += xp
      const L = i18n.global.locale.value
      for (const a of ACHIEVEMENTS) {
        if (!this.unlocked[a.id] && a.metric === metric && list.length >= a.goal) {
          this.unlocked[a.id] = new Date().toISOString()
          this.xp += a.xp
          Notify.create({ icon: 'workspace_premium', color: 'deep-purple-9', message: i18n.global.t('notify.achievement', { name: a.name[L] }), caption: `+${a.xp} XP` })
        }
      }
      if (this.rankIndex > before) Notify.create({ icon: 'military_tech', color: 'deep-orange-9', message: i18n.global.t('notify.rank', { name: this.rank.name[L] }) })
      return true
    },
    visit() {
      const today = localDay()
      if (this.lastDay === today) return
      this.streak = this.lastDay === yesterday() ? this.streak + 1 : 1
      this.lastDay = today
      this.record('day', today, 5)
    }
  }
})
