import { computed } from 'vue'
import { useLocalized } from './useLocalized'
import { record, countryName, resolve } from '@/services/catalog'
/** useFacets(['country', 'genre']) → reactive filter definitions for ArchiveBrowser. */
export function useFacets(keys) {
  const { t, L } = useLocalized()
  const src = (r) => (r.from ? resolve(r.from)?.record : null)
  const all = () => ({
    country: { key: 'country', label: t('facet.country'), values: (r) => r.countries || [r.country], text: (v) => L(countryName(v)) },
    technique: { key: 'technique', label: t('facet.technique'), values: (r) => r.techniques || src(r)?.techniques || [], text: (v) => L(record('technique', v)?.name) },
    genre: { key: 'genre', label: t('facet.genre'), values: (r) => r.genres || src(r)?.genres || [], text: (v) => t(`genre.${v}`) },
    decade: { key: 'decade', label: t('facet.decade'), values: (r) => [String(Math.floor((r.year || r.born) / 10) * 10)].filter((x) => x !== '0' && x !== 'NaN'), text: (v) => t('facet.decadeOf', { y: v }) },
    kind: { key: 'kind', label: t('facet.kind'), values: (r) => [r.kind], text: (v) => t(`kind.${v}`) },
    role: { key: 'role', label: t('facet.role'), values: (r) => r.roles, text: (v) => t(`role.${v}`) },
    shape: { key: 'shape', label: t('facet.shape'), values: (r) => [r.shape], text: (v) => t(`shape.${v}`) },
    origin: { key: 'origin', label: t('facet.origin'), values: (r) => (r.from ? [r.from] : []), text: (v) => L(resolve(v)?.title) },
    status: { key: 'status', label: t('facet.status'), values: (r) => [r.status], text: (v) => t(`studioStatus.${v}`) },
    studio: { key: 'studio', label: t('facet.studio'), values: (r) => r.studios || (r.studio ? [r.studio] : src(r)?.studios || []), text: (v) => { const s = record('studio', v); return L({ bg: s.name, en: s.en || s.name }) } }
  })
  return computed(() => { const f = all(); return keys.map((k) => f[k]) })
}
