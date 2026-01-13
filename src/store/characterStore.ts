import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { LocalCharacter } from '@/api/types'

interface CharacterState {
  characters: LocalCharacter[]
  addCharacter: (character: Omit<LocalCharacter, 'createdAt'>) => void
  removeCharacter: (id: string) => void
  getCharacter: (id: string) => LocalCharacter | undefined
}

export const useCharacterStore = create<CharacterState>()(
  persist(
    (set, get) => ({
      characters: [],

      addCharacter: (character) => {
        const newCharacter: LocalCharacter = {
          ...character,
          createdAt: Date.now(),
        }
        set((state) => ({
          characters: [newCharacter, ...state.characters],
        }))
      },

      removeCharacter: (id) => {
        set((state) => ({
          characters: state.characters.filter((c) => c.id !== id),
        }))
      },

      getCharacter: (id) => {
        return get().characters.find((c) => c.id === id)
      },
    }),
    {
      name: 'sora-characters',
    }
  )
)
