"use client";

import React, { useEffect, useRef, useState } from 'react';
import * as PIXI from 'pixi.js';
import { ZTypeGame } from '@/lib/gameLogic';
import { useGameStore } from '@/lib/store';

export default function GameStage() {
  const containerRef = useRef<HTMLDivElement>(null); // Main parent (for focus)
  const canvasWrapperRef = useRef<HTMLDivElement>(null); // SPECIFIC parent for Pixi Canvas

  const gameRef = useRef<ZTypeGame | null>(null);
  const appRef = useRef<PIXI.Application | null>(null);

  // Get state functions
  const { isPlaying, startGame, gameOver, score, wave } = useGameStore();
  const [isInitialized, setIsInitialized] = useState(false);

  // --- 1. HANDLE RESIZE ---
  useEffect(() => {
    const handleResize = () => {
      if (!gameRef.current || !containerRef.current) return;
      const parent = containerRef.current;
      gameRef.current.resize(parent.clientWidth, parent.clientHeight);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- 2. INIT GAME ---
  useEffect(() => {
    let isMounted = true;
    // if (!containerRef.current) return;

    const initGame = async () => {
      // 1. CLEANUP PREVIOUS INSTANCE (Fixes Double API Call)
      if (appRef.current) {
        appRef.current.destroy(true);
        appRef.current = null;
      }
      if (gameRef.current) {
        gameRef.current.destroy();
        gameRef.current = null;
      }

      // 2. SETUP NEW INSTANCE
      const app = new PIXI.Application();
      const parent = containerRef.current!;

      await app.init({
        width: parent.clientWidth,
        height: parent.clientHeight,
        backgroundColor: 0x111111,
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
      });

      if (!isMounted) {
        app.destroy(true); // Kill it immediately
        return;
      }

      // Attach Canvas to the WRAPPER, not the main container
      if (canvasWrapperRef.current) {
        canvasWrapperRef.current.innerHTML = ''; // Clear only the canvas area
        canvasWrapperRef.current.appendChild(app.canvas);

        // Ensure canvas fits
        app.canvas.style.width = "100%";
        app.canvas.style.height = "100%";
        app.canvas.style.display = "block";
      }

      const gameInstance = new ZTypeGame(app);
      gameRef.current = gameInstance;
      appRef.current = app;

      app.ticker.add((ticker) => {
        // Direct state check ensures we don't rely on stale closure variables
        if (useGameStore.getState().isPlaying) {
          gameInstance.update(ticker.deltaTime);
        }
      });

      setIsInitialized(true);
    };

    // initGame();
    // Run Init
    // Only init if wrapper is ready
    if (canvasWrapperRef.current && !appRef.current) {
      initGame();
    }

    return () => {
      // Cleanup logic if needed (commented out to prevent strict mode flicker in dev)
      // if (gameRef.current) gameRef.current.destroy();
      // if (gameRef.current) {
      //   gameRef.current.destroy();
      //   gameRef.current = null;
      // }
      // // Note: app.destroy() is usually handled inside game.destroy(), 
      // // but we double check here to be safe.
      // if (appRef.current && appRef.current.renderer) {
      //   appRef.current.destroy(true);
      //   appRef.current = null;
      // }
      isMounted = false; // Tell any pending init to abort

      if (gameRef.current) {
        gameRef.current.destroy();
        gameRef.current = null;
      }

      if (appRef.current) {
        // We use a try-catch because destroying a destroyed app throws errors in v8
        try {
          appRef.current.destroy(true);
        } catch (e) {
          console.warn("Cleanup warning:", e);
        }
        appRef.current = null;
      }
    };
  }, []);

  // --- 3. INPUT HANDLING (THE FIX) ---
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      // CRITICAL FIX: Get the *current* state directly from the store.
      // Do not use the `isPlaying` variable from the component scope,
      // as it will be stale inside this event listener.
      const currentState = useGameStore.getState();

      if (!gameRef.current || !currentState.isPlaying || currentState.gameOver) return;

      gameRef.current.handleInput(e.key);
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // --- 4. START HANDLER ---
  const handleStart = () => {
    if (gameOver) {
      // Simple reload for clean restart
      window.location.reload();
    } else {
      startGame();
      // Force focus so the user doesn't have to click the background to type
      containerRef.current?.focus();
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen bg-[#111111] overflow-hidden outline-none"
      // tabIndex is required to make a DIV focusable
      tabIndex={0}
    >
      {/* --- LAYER 1: PIXI CANVAS WRAPPER --- */}
      {/* This div is dedicated to holding the canvas so we don't wipe the UI */}
      <div
        ref={canvasWrapperRef}
        className="absolute inset-0 w-full h-full z-0"
      />

      {/* UI Overlay */}
      <div className="absolute top-5 left-5 text-[#FF4500] font-mono z-10 text-2xl font-bold tracking-widest shadow-black drop-shadow-md pointer-events-none">
        SCORE: {score}
      </div>
      <div className="absolute top-5 right-5 text-[#FF4500] font-mono z-10 text-2xl font-bold tracking-widest pointer-events-none drop-shadow-md">
        WAVE: {wave}
      </div>

      {/* Menus */}
      {(!isPlaying || gameOver) && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm">
          <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-linear-to-br from-[#FF4500] to-[#FFA500] mb-8 font-mono tracking-tighter drop-shadow-[0_0_15px_rgba(255,69,0,0.5)]">
            TYPE
          </h1>

          {gameOver && (
            <div className="mb-8 text-center animate-pulse">
              <p className="text-red-500 text-3xl font-bold font-mono">SYSTEM CRASH</p>
              <p className="text-gray-400 mt-2">Score: {score} | Wave: {wave}</p>
            </div>
          )}

          <button
            onClick={handleStart}
            className="px-10 py-4 bg-[#FF4500] hover:bg-[#FF6347] text-black font-black rounded-sm text-xl md:text-2xl shadow-[0_0_20px_rgba(255,69,0,0.6)] transition-all hover:scale-105 active:scale-95 tracking-widest border border-orange-500"
            disabled={!isInitialized}
          >
            {isInitialized ? (gameOver ? "REBOOT SYSTEM" : "INITIATE") : "LOADING..."}
          </button>
        </div>
      )}

      {/* Player Ship Marker */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-0 h-0 border-l-15 border-l-transparent border-r-15 border-r-transparent border-b-30 border-b-[#FF4500] drop-shadow-[0_0_10px_#FF4500] pointer-events-none z-0" />

    </div>
  );
}