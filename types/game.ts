// types/game.ts

export interface Enemy {
  id: number;
  x: number;
  y: number;
  word: string;
  typedIndex: number; // Index of the next character to match
  isDead: boolean;
}

export interface Projectile {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // 0.0 to 1.0
  color: number;
}

export interface GameState {
  enemies: Enemy[];
  projectiles: Projectile[];
  particles: Particle[];
  activeTarget: Enemy | null; // The enemy currently locked onto
  lastSpawn: number;
}