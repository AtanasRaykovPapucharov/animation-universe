import { defineStore } from 'pinia'
import { useAchievementStore } from './achievement'
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
export const newPanel = (over = {}) => ({ id: uid(), image: '', shot: 'medium', angle: 'eye', move: 'static', transition: 'cut', duration: 2, action: '', dialogue: '', camera: '', note: '', ...over })
export const useStoryboardStore = defineStore('storyboard', {
  state: () => ({ projects: [], currentId: '' }),
  persist: ['projects', 'currentId'],
  getters: { current: (s) => s.projects.find((p) => p.id === s.currentId) || null },
  actions: {
    create(title, template) {
      const p = { id: uid(), title, template: template.id, ratio: template.ratio, updated: Date.now(), scenes: template.scenes.map((sc) => ({ id: uid(), title: sc.title, panels: sc.panels.map((x) => newPanel(x)) })) }
      this.projects.unshift(p); this.currentId = p.id
      useAchievementStore().record('storyboard', p.id, 15)
      return p
    },
    remove(id) { this.projects = this.projects.filter((p) => p.id !== id); if (this.currentId === id) this.currentId = '' },
    addScene(title) { this.current.scenes.push({ id: uid(), title, panels: [newPanel()] }) },
    addPanel(scene, after = scene.panels.length) { const p = newPanel(); scene.panels.splice(after, 0, p); useAchievementStore().record('panel', p.id, 3); return p },
    duplicatePanel(scene, i) { scene.panels.splice(i + 1, 0, { ...scene.panels[i], id: uid() }) },
    movePanel(from, i, to, j) { const [p] = from.panels.splice(i, 1); to.panels.splice(j, 0, p) },
    touch() { if (this.current) this.current.updated = Date.now() }
  }
})
