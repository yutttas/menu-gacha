import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { AppPhase, CardData, Language } from '../types/gacha';

interface GachaState {
  phase: AppPhase;
  language: Language;
  input: string;
  cardData: CardData | null;
  isLoading: boolean;
  history: CardData[];
  isHistoryView: boolean;
  
  setPhase: (phase: AppPhase) => void;
  setLanguage: (lang: Language) => void;
  setInput: (input: string) => void;
  setCardData: (data: CardData | null) => void;
  setIsLoading: (loading: boolean) => void;
  setIsHistoryView: (isHistoryView: boolean) => void;
  addToHistory: (card: CardData) => void;
  removeFromHistory: (id: string) => void;
  reset: () => void;
}

export const useGachaStore = create<GachaState>()(
  persist(
    (set) => ({
      phase: 'input',
      language: 'ja',
      input: '',
      cardData: null,
      isLoading: false,
      history: [],
      isHistoryView: false,

      setPhase: (phase) => set({ phase }),
      setLanguage: (language) => set({ language }),
      setInput: (input) => set({ input }),
      setCardData: (cardData) => set({ cardData }),
      setIsLoading: (isLoading) => set({ isLoading }),
      setIsHistoryView: (isHistoryView) => set({ isHistoryView }),
      addToHistory: (card) => set((state) => {
        // Prevent duplicates
        if (state.history.some(c => c.id === card.id)) return state;
        return { history: [card, ...state.history] };
      }),
      removeFromHistory: (id) => set((state) => ({
        history: state.history.filter((c) => c.id !== id),
      })),
      reset: () => set({ phase: 'input', input: '', cardData: null, isLoading: false, isHistoryView: false }),
    }),
    {
      name: 'gacha-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ history: state.history, language: state.language }), // Only persist history and language
    }
  )
);
