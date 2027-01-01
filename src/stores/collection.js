import { defineStore } from 'pinia'
import { useAchievementStore } from './achievement'
/** items: { 'film:akira': { fav, status, rating, note, at } } – status: '', 'want', 'watching', 'seen' */
export const useCollectionStore = defineStore('collection', {
  state: () => ({ items: {}, lists: [], history: [] }),
  persist: ['items', 'lists', 'history'],
  getters: {
    get: (s) => (key) => s.items[key] || { fav: false, status: '', rating: 0, note: '' },
    saved: (s) => Object.entries(s.items).map(([key, v]) => ({ key, type: key.split(':')[0], id: key.slice(key.indexOf(':') + 1), ...v })).sort((a, b) => b.at - a.at)
  },
  actions: {
    patch(key, change) {
      const next = { ...this.get(key), ...change, at: Date.now() }
      if (!next.fav && !next.status && !next.rating && !next.note) delete this.items[key]
      else { this.items[key] = next; useAchievementStore().record('saved', key, 2) }
    },
    visit(key) {
      this.history = [{ key, at: Date.now() }, ...this.history.filter((h) => h.key !== key)].slice(0, 120)
    },
    addList(name) { this.lists.push({ id: 'l' + Date.now(), name, keys: [] }) },
    removeList(id) { this.lists = this.lists.filter((l) => l.id !== id) },
    toggleInList(id, key) {
      const l = this.lists.find((x) => x.id === id)
      if (l) l.keys = l.keys.includes(key) ? l.keys.filter((k) => k !== key) : [...l.keys, key]
    }
  }
})
