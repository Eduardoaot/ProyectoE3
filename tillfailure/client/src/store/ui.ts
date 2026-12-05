import { create } from 'zustand';

type UiState = {
  reportOpen: boolean;
  openReport: () => void;
  closeReport: () => void;
  toast: { id: number; text: string; tone: 'ok' | 'error' } | null;
  showToast: (text: string, tone?: 'ok' | 'error') => void;
  hideToast: () => void;
};

export const useUi = create<UiState>((set) => ({
  reportOpen: false,
  openReport: () => set({ reportOpen: true }),
  closeReport: () => set({ reportOpen: false }),
  toast: null,
  showToast: (text, tone = 'ok') => set({ toast: { id: Date.now(), text, tone } }),
  hideToast: () => set({ toast: null }),
}));
