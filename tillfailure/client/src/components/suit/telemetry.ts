import { create } from 'zustand';

export type SuitMode = 'good' | 'risky' | 'xray';
export type Confidence = 'High' | 'Medium' | 'Low';

export const RISKY_ALERT = 'Risky move: knees caving in. Suit vibrated.';
export const GOOD_ALERT = 'Good rep';

type Telemetry = {
  reps: number;
  score: number;
  confidence: Confidence;
  quads: number;
  glutes: number;
  lowerBack: number;
  alert: string;
  alertTone: 'ok' | 'risk';
  alertId: number;
  reset: () => void;
  set: (p: Partial<Omit<Telemetry, 'reset' | 'set'>>) => void;
};

const initial = {
  reps: 0,
  score: 92,
  confidence: 'High' as Confidence,
  quads: 12,
  glutes: 10,
  lowerBack: 8,
  alert: 'Calibrated. Start your set.',
  alertTone: 'ok' as const,
  alertId: 0,
};

/** Live values written by the 3D loop and read by the HUD. All simulated. */
export const useTelemetry = create<Telemetry>((set) => ({
  ...initial,
  reset: () => set(initial),
  set: (p) => set(p),
}));
