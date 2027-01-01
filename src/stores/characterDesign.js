import { defineStore } from 'pinia'
import { useAchievementStore } from './achievement'
export const blank = () => ({
  id: '', name: '', role: '', personality: '', backstory: '', want: '', flaw: '', costumeNote: '',
  shape: 'circle', heads: 3, headSize: 1, width: 1, hair: 'tuft', costume: 'scarf', eyes: 'round', ears: 'none',
  skin: '#f0c9a0', main: '#4a2f80', accent: '#f2755c', dark: '#26262f', extra: '#e6bd6a'
})
export const useCharacterDesignStore = defineStore('characterDesign', {
  state: () => ({ saved: [], draft: blank() }),
  persist: ['saved', 'draft'],
  actions: {
    save() {
      const d = JSON.parse(JSON.stringify(this.draft))
      if (!d.id) { d.id = 'c' + Date.now(); this.draft.id = d.id; this.saved.unshift(d); useAchievementStore().record('design', d.id, 20) } else this.saved = this.saved.map((x) => (x.id === d.id ? d : x))
    },
    open(id) { this.draft = JSON.parse(JSON.stringify(this.saved.find((x) => x.id === id))) },
    remove(id) { this.saved = this.saved.filter((x) => x.id !== id); if (this.draft.id === id) this.draft = blank() },
    reset() { this.draft = blank() }
  }
})
