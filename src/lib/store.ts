import { create } from 'zustand'

interface AppState {
  selectedWeekId: string | null
  setSelectedWeekId: (id: string | null) => void
}

export const useAppStore = create<AppState>((set) => ({
  selectedWeekId: null,
  setSelectedWeekId: (id) => set({ selectedWeekId: id }),
}))