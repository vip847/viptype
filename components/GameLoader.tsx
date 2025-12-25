"use client";

import dynamic from 'next/dynamic';

// dynamically import GameStage with SSR disabled
const GameStage = dynamic(() => import('./GameStage'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-screen bg-[#111111] text-[#FF4500] font-mono animate-pulse">
      LOADING SYSTEM...
    </div>
  ),
});

export default function GameLoader() {
  return <GameStage />;
}