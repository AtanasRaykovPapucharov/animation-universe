import { defineStore } from 'pinia'
/** Read-only record set + remembered view settings (filters, sort) for an archive page. */
export const catalogStore = (id, records, defaults = {}) => defineStore(id, {
  state: () => ({ view: { q: '', sort: 'year', dir: 1, filters: {}, ...defaults } }),
  persist: ['view'],
  getters: {
    all: () => records,
    byId: () => (rid) => records.find((r) => r.id === rid)
  },
  actions: {
    setFilter(key, value) { this.view.filters = { ...this.view.filters, [key]: value || '' } },
    reset() { this.view = { q: '', sort: 'year', dir: 1, filters: {}, ...defaults } }
  }
})
