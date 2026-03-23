import { create } from 'zustand';

interface OnboardingState {
  nickname: string;
  concerns: string[];
  setNickname: (name: string) => void;
  toggleConcern: (concern: string) => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  nickname: '',
  concerns: [],
  setNickname: (name) => set({ nickname: name }),
  toggleConcern: (concern) =>
    set((state) => ({
      concerns: state.concerns.includes(concern)
        ? state.concerns.filter((c) => c !== concern)
        : [...state.concerns, concern],
    })),
  reset: () => set({ nickname: '', concerns: [] }),
}));
