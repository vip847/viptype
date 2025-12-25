# VIPType Clone - Next.js & PixiJS

A modern, high-performance web-based typing shooter game inspired by the classic **VIPType**. Built using **Next.js 14**, **PixiJS v8**, and **Tailwind CSS**.

This project demonstrates how to combine the reactive UI power of React with the high-speed rendering capabilities of WebGL (PixiJS) to create a seamless gaming experience.

## 🚀 Features

* **Core Mechanics:** Authentic "Type to Shoot" gameplay with target locking and projectile physics.
* **High Performance:** Uses **PixiJS v8** for WebGL-accelerated rendering (60 FPS).
* **Wave System:** Infinite stages with increasing difficulty (faster enemies, longer words).
* **Dynamic Vocabulary:** Fetches real words related to technology/coding via the **Datamuse API**.
* **Robust Fallback:** Offline-ready word generator in case the API is unreachable.
* **Responsive Design:** Fully adapts to desktop and mobile screens using a responsive canvas system.
* **Visuals:** Neon "Dark & Orange" aesthetic with particle explosions and glows.

## 🛠️ Tech Stack

* **Framework:** [Next.js 14 (App Router)](https://nextjs.org/)
* **Rendering Engine:** [PixiJS v8](https://pixijs.com/)
* **State Management:** [Zustand](https://github.com/pmndrs/zustand) (Bridges React UI and Game Logic)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/)
* **Language:** TypeScript
* **Data Source:** [Datamuse API](https://www.datamuse.com/api/)

## 📦 Getting Started

### Prerequisites

* Node.js 18.17 or later

### Installation

1.  Clone the repository:
    ```bash
    git clone [https://github.com/your-username/viptype.git](https://github.com/your-username/viptype.git)
    cd viptype
    ```

2.  Install dependencies:
    ```bash
    npm install
    # or
    yarn install
    ```

3.  Run the development server:
    ```bash
    npm run dev
    ```

4.  Open [http://localhost:3000](http://localhost:3000) with your browser to play.

## 📂 Project Structure

```
├── app/
│ ├── layout.tsx # Main entry point
│ ├── page.tsx # Main child
│ └── globals.css # Global styles (Tailwind imports)
├── components/
│ ├── GameStage.tsx # Main Game Wrapper (Canvas + UI Overlay)
│ └── GameLoader.tsx # Handles dynamic loading (SSR disable)
├── lib/
│ ├── gameLogic.ts # Pure Class-based Game Engine (PixiJS logic)
│ ├── store.ts # Zustand Store (Score, Game Over state)
│ ├── wordService.ts # API Fetching & Dictionary Logic
│ └── gameData.ts # Constants & Configuration
├── public/ # Static assets
└── type/
  └── game.ts # Type Definitions for game
```

## 🎮 How to Play

1.  Click **INITIATE** to start the game.
2.  **Type the letters** you see on the enemy ships.
3.  Once you start typing a word, your ship **locks on** to that enemy. You must finish that word before targeting another.
4.  Don't let the enemies reach the bottom of the screen!
5.  Survive as many stages as possible.

## 🔧 Architecture Highlights

* **Hybrid Rendering:** The game loop runs outside of React's render cycle for maximum performance, while the UI (Score, Menus) uses React components for easy styling.
* **Cleanup Management:** Implements robust cleanup logic to handle React Strict Mode double-mounting, preventing "Zombie" game instances.
* **Input Focus:** Manages DOM focus states to ensure keystrokes are captured immediately upon game start.

## 🤝 Credits

* Original Game Concept: [PhobosLab (ZType)](https://zty.pe/)
* Built by: Viplao Itankar