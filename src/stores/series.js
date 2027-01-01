import { catalogStore } from './catalogFactory'
import { SERIES } from '@/data/series'
export const useSeriesStore = catalogStore('series', SERIES)
