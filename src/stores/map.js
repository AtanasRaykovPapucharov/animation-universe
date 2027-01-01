import { defineStore } from 'pinia'
import { useAchievementStore } from './achievement'
export const useMapStore = defineStore('map', {
  state: () => ({ country: '', continent: '', kinds: [], technique: '', period: '', visited: [] }),
  persist: ['kinds', 'visited'],
  actions: {
    open(id) {
      this.country = id
      if (!this.visited.includes(id)) this.visited.push(id)
      useAchievementStore().record('country', id, 8)
    }
  }
})
