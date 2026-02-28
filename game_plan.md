✅ MASTER PROMPT: “Fate Button – 1D Web Game”

You can copy everything below and paste it into your LLM.

🎮 GAME TITLE

Fate Button

🧠 GAME CONCEPT

Build a minimal 1D browser game where:

The player moves on a straight horizontal line.

The character runs automatically.

The player has one mysterious button called “FATE”.

Pressing the button triggers a random effect (good, bad, or crazy).

The player must reach the goal using skill + luck.

The main fun is risk vs reward.

👤 PLAYER / CHARACTER

Simple 2D shape (circle / square / small sprite).

Moves left → right automatically.

Can jump (optional).

Has:

position (x)

velocity

gravity

health (optional)

Has collision with obstacles.

No complex animations.

🌍 WORLD / LEVEL DESIGN

World is a straight horizontal line.

Contains:

Platforms

Spikes

Gaps

Walls

Enemies (optional)

Goal flag 🏁

Levels are generated or predefined.

Everything scrolls from right to left OR player moves right.

⚙️ PHYSICS SYSTEM

Simple arcade physics:

Gravity: constant downward force

Jump: instant upward velocity

Collision detection:

Player ↔ ground

Player ↔ obstacles

Basic rectangle collision

No advanced physics engine.

🔴 FATE BUTTON SYSTEM

One big red button on screen.

When pressed:

Pick one random effect from list.

Example Effects
Good

Teleport forward

Shield for 5s

Slow motion

Remove obstacles

Double jump

Bad

Reverse controls

Faster gravity

Shrink player

Screen shake

Speed up enemies

Crazy

Flip world

Random teleport

Clone enemies

Time freeze

Color glitch

Each effect lasts few seconds.

Only one active at a time.

Cooldown optional.

🖥️ USER INTERFACE

Layout:

Top: Score / Distance

Center: Canvas (game)

Bottom: Big FATE button

Optional: Restart button

Mobile-friendly.

Button must be large and tempting.

🎯 GAME OBJECTIVE

Reach the goal flag

Or survive as long as possible

High score = distance + time

Game restarts on death.

🔄 GAME LOOP

Use requestAnimationFrame:

Update player physics

Apply gravity

Apply active fate effect

Check collisions

Update score

Render canvas

Repeat

🏗️ GAME ARCHITECTURE
Main Components
/game
  ├─ GameEngine
  ├─ Player
  ├─ LevelManager
  ├─ PhysicsEngine
  ├─ FateSystem
  ├─ Renderer
  └─ UI
Responsibilities
GameEngine

Main loop

Start/stop/reset

Player

Position

Velocity

Jump

Draw

LevelManager

Load/generate obstacles

Scroll world

PhysicsEngine

Gravity

Collision detection

FateSystem

Effect list

Random picker

Timer

Apply/remove effects

Renderer

Draw everything to canvas

UI

Buttons

Score display

🛠️ TECH STACK

Use:

Next.js (App Router or Pages)

React

HTML5 Canvas

TypeScript (preferred)

CSS / Tailwind (optional)

No external game engine.

📦 DEPENDENCIES

Required:

{
  "react": "latest",
  "next": "latest"
}

Optional:

Zustand (state)

Howler.js (sound)

Tailwind CSS (UI)

Avoid heavy libraries.

📁 PROJECT STRUCTURE
/app
  /game
    page.tsx
/components
  GameCanvas.tsx
  FateButton.tsx
/lib
  engine.ts
  physics.ts
  fate.ts
  level.ts
  player.ts
/styles
💾 STATE MANAGEMENT

Store:

gameState = {
  running: boolean,
  score: number,
  player: PlayerState,
  level: LevelState,
  activeEffect: Effect | null
}

Reset on death.

🔊 AUDIO (OPTIONAL)

Button click sound

Death sound

Win sound

Effect sound

Use Web Audio API or Howler.

🚀 PERFORMANCE RULES

60 FPS

No unnecessary re-renders

Canvas drawing only

Use useRef for game objects

🔒 IMPORTANT DESIGN RULES

No tutorial text

No explanation of effects

Let player discover

Fast restart

One-click replay

Mystery is core feature.

🌟 FUTURE FEATURES (OPTIONAL)

Daily seed

Leaderboard

Share score

Skins

Unlockable effects

🧩 GOAL FOR CODE GENERATION

Generate:

Complete playable Next.js game

Modular architecture

Clean TypeScript

Well-commented

Easy to extend

Focus on clarity + performance.

✅ END OF PROMPT