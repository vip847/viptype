// lib/gameLogic.ts
import * as PIXI from 'pixi.js';
import { useGameStore } from './store';
import { fetchStageWords } from './wordService';

// --- THEME CONSTANTS ---
const THEME = {
  BG: 0x111111,          // Very Dark Gray
  PLAYER: 0xFF4500,      // Orange Red
  ENEMY_IDLE: 0xFF8C00,  // Dark Orange
  ENEMY_TYPED: 0xFFD700, // Gold/Yellow (Highlight)
  BULLET: 0xFFFF00,      // Yellow
  PARTICLE: 0xFF4500,    // Orange
  TEXT_GLOW: 0xFFA500    // Orange Glow
};

export class ZTypeGame {
  app: PIXI.Application;

  // Entities
  enemies: { container: PIXI.Container; word: string; typedIndex: number; id: number; velocity: number; width: number }[] = [];
  projectiles: { gfx: PIXI.Graphics; targetX: number; targetY: number; id: number }[] = [];
  particles: { gfx: PIXI.Graphics; vx: number; vy: number; life: number }[] = [];

  // Stage State
  stage = 1;
  wordsToSpawn: string[] = []; // The queue for the CURRENT stage
  activeTarget: number | null = null;
  lastSpawn = 0;
  spawnRate = 2000;

  // Game Status
  isGameOver = false;
  isStageClear = false;
  isLoadingStage = false;

  // Layers
  gameLayer: PIXI.Container;

  constructor(app: PIXI.Application) {
    this.app = app;
    this.gameLayer = new PIXI.Container();
    this.app.stage.addChild(this.gameLayer);

    // Initial Resize
    this.resize(app.screen.width, app.screen.height);

    // Start Stage 1
    this.startStage(1);
  }

  resize(width: number, height: number) {
    this.app.renderer.resize(width, height);
    // Redraw/Reposition static elements if needed (like the player ship)
    // We draw the ship dynamically in the update loop or method to handle resize
  }

  async startStage(level: number) {
    this.isStageClear = false;
    this.isLoadingStage = true;
    this.stage = level;

    useGameStore.getState().setWave(level);

    // Calculate Difficulty
    const wordCount = 5 + (level * 2); // Stage 1: 7 words, Stage 2: 9 words...
    this.spawnRate = Math.max(500, 2000 - (level * 100)); // Spawns get faster

    // Fetch Words
    this.wordsToSpawn = await fetchStageWords(wordCount);

    this.isLoadingStage = false;
    this.lastSpawn = Date.now(); // Reset timer

    // UI Notification (Optional: You could trigger a React toast here)
    console.log(`STARTING STAGE ${level}`);
  }

  spawnEnemy() {
    if (this.wordsToSpawn.length === 0) return; // No more words in this stage

    const word = this.wordsToSpawn.shift() as string;

    // Random X Position (Responsive)
    // Padding of 50px on sides
    const x = 50 + Math.random() * (this.app.screen.width - 200);

    const container = new PIXI.Container();
    container.x = x;
    container.y = -40; // Start slightly above screen

    const fontSize = this.app.screen.width < 600 ? 18 : 24; // Smaller text on mobile

    const typedStyle = new PIXI.TextStyle({
      fontFamily: 'Courier New', fontSize: fontSize, fontWeight: 'bold', fill: THEME.ENEMY_TYPED
    });
    const remainStyle = new PIXI.TextStyle({
      fontFamily: 'Courier New', fontSize: fontSize, fontWeight: 'bold', fill: THEME.ENEMY_IDLE
    });

    const typedText = new PIXI.Text({ text: '', style: typedStyle });
    const remainText = new PIXI.Text({ text: word, style: remainStyle });

    container.addChild(typedText);
    container.addChild(remainText);

    this.gameLayer.addChild(container);

    // Store width for centering bullets later
    const totalWidth = remainText.width;

    this.enemies.push({
      container,
      word,
      typedIndex: 0,
      id: Math.random(),
      velocity: 0.5 + (this.stage * 0.1), // Enemies get faster per stage
      width: totalWidth
    });
  }

  spawnProjectile(targetX: number, targetY: number) {
    const gfx = new PIXI.Graphics().circle(0, 0, 4).fill(THEME.BULLET);
    gfx.x = this.app.screen.width / 2;
    gfx.y = this.app.screen.height - 50;
    this.gameLayer.addChild(gfx);
    this.projectiles.push({ gfx, targetX, targetY, id: Math.random() });
  }

  spawnExplosion(x: number, y: number) {
    for (let i = 0; i < 8; i++) {
      const gfx = new PIXI.Graphics().rect(0, 0, 4, 4).fill(THEME.PARTICLE);
      gfx.x = x;
      gfx.y = y;
      this.gameLayer.addChild(gfx);
      this.particles.push({
        gfx,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.5) * 12,
        life: 1.0
      });
    }
  }

  handleInput(key: string) {
    if (this.isGameOver || this.isStageClear || this.isLoadingStage) return;

    if (this.activeTarget) {
      const enemy = this.enemies.find(e => e.id === this.activeTarget);
      if (enemy) {
        const nextChar = enemy.word[enemy.typedIndex];
        if (key === nextChar) {
          enemy.typedIndex++;
          this.updateEnemyText(enemy);

          // Shoot at the estimated position of the letter
          const charWidth = enemy.width / enemy.word.length;
          const targetX = enemy.container.x + (enemy.typedIndex * charWidth);
          this.spawnProjectile(targetX, enemy.container.y + 10);

          if (enemy.typedIndex === enemy.word.length) {
            this.destroyEnemy(enemy);
          }
        }
      }
    } else {
      // Find new target
      const candidates = this.enemies.filter(e => e.word.startsWith(key));
      if (candidates.length > 0) {
        // Sort by closest to bottom
        candidates.sort((a, b) => b.container.y - a.container.y);
        const target = candidates[0];

        this.activeTarget = target.id;
        target.typedIndex++;
        this.updateEnemyText(target);

        const charWidth = target.width / target.word.length;
        this.spawnProjectile(target.container.x + charWidth, target.container.y + 10);

        if (target.typedIndex === target.word.length) {
          this.destroyEnemy(target);
        }
      }
    }
  }

  updateEnemyText(enemy: any) {
    const typedText = enemy.container.children[0] as PIXI.Text;
    const remainText = enemy.container.children[1] as PIXI.Text;

    typedText.text = enemy.word.substring(0, enemy.typedIndex);
    remainText.text = enemy.word.substring(enemy.typedIndex);
    remainText.x = typedText.width;
  }

  destroyEnemy(enemy: any) {
    this.spawnExplosion(enemy.container.x + (enemy.width / 2), enemy.container.y);
    this.gameLayer.removeChild(enemy.container);
    this.enemies = this.enemies.filter(e => e.id !== enemy.id);
    this.activeTarget = null;
    useGameStore.getState().addScore(10 * this.stage);
  }

  update(delta: number) {
    if (this.isGameOver) return;

    // --- STAGE LOGIC ---
    // If no enemies left and no words to spawn, stage is clear
    if (this.enemies.length === 0 && this.wordsToSpawn.length === 0 && !this.isLoadingStage) {
      // Start next stage
      this.startStage(this.stage + 1);
      return;
    }

    const now = Date.now();
    if (now - this.lastSpawn > this.spawnRate && !this.isLoadingStage) {
      this.spawnEnemy();
      this.lastSpawn = now;
    }

    // --- UPDATES ---

    // Draw Player (Every frame to keep it centered on resize)
    // We could optimize this by only drawing on resize, but this is fine for 2D
    // Ideally, make the player a sprite/graphic and just update .x

    this.enemies.forEach(e => {
      e.container.y += e.velocity * delta;

      // BUG FIX: Ensure we use current screen height
      // "Ending before reaching the end" was likely due to fixed height checks
      if (e.container.y > this.app.screen.height - 20) {
        this.isGameOver = true;
        useGameStore.getState().setGameOver(true);
      }
    });

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      const dx = p.targetX - p.gfx.x;
      const dy = p.targetY - p.gfx.y;
      const angle = Math.atan2(dy, dx);

      p.gfx.x += Math.cos(angle) * 15 * delta;
      p.gfx.y += Math.sin(angle) * 15 * delta;

      if (Math.hypot(dx, dy) < 20) {
        this.gameLayer.removeChild(p.gfx);
        this.projectiles.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.gfx.x += p.vx * delta;
      p.gfx.y += p.vy * delta;
      p.life -= 0.05 * delta;
      p.gfx.alpha = p.life;
      if (p.life <= 0) {
        this.gameLayer.removeChild(p.gfx);
        this.particles.splice(i, 1);
      }
    }
  }

  destroy() {
    this.isGameOver = true; // Stop the loop logic immediately

    // Safely destroy Pixi App
    if (this.app && this.app.renderer) {
      try {
        this.app.destroy(true, { children: true });
      } catch (e) {
        console.warn("Pixi destroy warning:", e);
      }
    }
  }
}