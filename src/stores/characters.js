import { catalogStore } from './catalogFactory'
import { CHARACTERS } from '@/data/characters'
export const useCharactersStore = catalogStore('characters', CHARACTERS)
