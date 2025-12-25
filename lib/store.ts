// lib/store.ts
import { create } from 'zustand';

interface GameStore {
  score: number;
  wave: number;
  gameOver: boolean;
  isPlaying: boolean;
  addScore: (points: number) => void;
  setWave: (wave: number) => void;
  setGameOver: (status: boolean) => void;
  startGame: () => void;
  reset: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  score: 0,
  wave: 1,
  gameOver: false,
  isPlaying: false,

  addScore: (points) => set((state) => ({ score: state.score + points })),
  setWave: (wave) => set({ wave }),
  setGameOver: (status) => set({ gameOver: status, isPlaying: !status }),
  startGame: () => set({ score: 0, gameOver: false, isPlaying: true }),
  reset: () => set({ score: 0, gameOver: false, isPlaying: false }),
}));