Echo World (1D ASCII runner — Next.js + TypeScript)

Build Echo World, a single-fileline 1D ASCII game using Next.js + TypeScript. The game runs in the browser (no server required). The player symbol (@) automatically runs right; the player can move left/right, and perform a simple jump action (discrete vertical state) to avoid obstacles. Each run is recorded as a sequence of ticks and player actions; when the player dies, that run becomes an Echo (ghost) that replays deterministically in subsequent runs and behaves as an enemy. The game fills up with ghosts over repeated failures — making the game progressively harder.

Deliverables:

Full Next.js project structure (TypeScript).

A single playable page / (React component) with game loop, rendering, input handling, storage, settings UI.

Clean, commented code and minimal CSS (monospace) so the ASCII world looks good.

Unit test examples for core algorithms (record/replay).

Documentation/README describing how to run and tweak parameters.

🎮 Game Concept (Simple + Concrete)

World: a single horizontal line of ASCII characters (fixed width, e.g. 120 columns).

Player: @ with integer x index (0..width-1) and a boolean isJumping state.

Tiles: plain chars — . empty, # wall/obstacle (cannot enter), _ ground, ^ spike (instant death), $ goal.

Enemies/Ghosts: E (ghost replay from previous runs). Ghosts follow recorded positions per tick.

Control: Left (A/←) moves left one cell; Right (D/→) moves right one cell; Space triggers jump (lasts N ticks, bypasses obstacles while in jump state). Player also auto-moves right slowly if no left/right input (optional toggle).

Tick rate: fixed logic tick at T = 12 ticks/sec (configurable). Use requestAnimationFrame to drive visuals and a fixed timestep loop for logic.

🌍 World & Physics (discrete rules)

Discrete 1D: positions are integers; vertical is boolean (ground / jumping).

Movement: on each tick:

If moveRight input: x += 1.

If moveLeft input: x -= 1.

If in jump state: position x still changes but collision check with obstacles is ignored (jump lets you pass obstacles for jumpDurationTicks), however spikes ^ still kill during jump if designed to do so (configurable).

Boundaries: 0 <= x < width.

Collision:

If player x equals a tile with # and not jumping → block movement (stay), optionally bounce back.

If x equals ^ or E (ghost occupies same x) → die.

If x equals $ → level goal/complete.

Ghosts:

A ghost stores a list of pos[tick] and action[tick] for each tick of the recorded run.

On replay, at globalTick g, each ghost uses pos[g - ghost.startTick] (if exists) to determine its position and render E. Ghosts are passive, but colliding with a ghost kills player.

Death:

On death, record final tick; convert that run to a ghost object and append to ghost list (persist to localStorage).

🧱 Game Content & Characters

Player: ASCII @. Very small — personality comes from sound/particles.

Ghost: ASCII E (or a faint e). May render with lower intensity (CSS opacity).

Map: simple strings per level. Example:

".__..#...^....$........"

World Tone: Minimal, moody. Sound optional. Visuals are black background, green monospace ASCII.

🗂 Data Models (TypeScript interfaces)
type TileChar = '.' | '#' | '^' | '$' | '_' | ' ';

interface World {
  width: number;
  tiles: string; // length === width, e.g. ".#..^.$..."
  levelId?: string;
}

interface PlayerState {
  x: number;
  isJumping: boolean;
  jumpRemaining: number; // ticks
}

interface RunTick {
  x: number;
  action: 'none' | 'jump' | 'left' | 'right';
}

interface Ghost {
  id: string; // uuid
  startTick: number; // usually 0 for simple runs
  ticks: RunTick[]; // ticks[0] is initial state at start
  runMeta: { diedAtTick?: number; createdAt: number; runNumber: number };
}

interface GameState {
  world: World;
  player: PlayerState;
  ghosts: Ghost[];
  tick: number; // global tick counter
  running: boolean;
  currentRunId?: string;
}
🧠 Key Algorithms (pseudocode)
1) Fixed-timestep game loop (12 ticks/sec)
const TICK_RATE = 1000 / 12; // ms
let lastTime = performance.now();
let accumulator = 0;

function raf(now) {
  accumulator += now - lastTime;
  lastTime = now;
  while (accumulator >= TICK_RATE) {
    gameTick(); // update logic
    accumulator -= TICK_RATE;
  }
  render(); // draw latest state
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);
2) Recording player run
let currentRun: RunTick[] = [];
function gameTick() {
  // decide player x, jump state
  const action = detectAction(); // 'left'|'right'|'jump'|'none'
  currentRun.push({ x: player.x, action });
  // update ghosts positions by reading ghost.ticks[globalTick - ghost.startTick]
  // collision checks...
  tick++;
}
3) Turning run into ghost
function onDeath() {
  const id = uuid();
  const ghost: Ghost = {
    id, startTick: 0, ticks: currentRun, runMeta: { diedAtTick: tick, createdAt: Date.now(), runNumber: runNumber }
  };
  ghosts.push(ghost);
  persistGhostsToLocalStorage(ghosts);
  startNewRun();
}
4) Ghost replay position
function ghostPositionAt(ghost: Ghost, globalTick: number) {
  const index = globalTick - ghost.startTick;
  if (index < 0 || index >= ghost.ticks.length) return null;
  return ghost.ticks[index].x;
}
🧩 Difficulty & Balancing Rules

Ghost cap: limit stored ghosts to N (e.g., 20). When exceeding, discard oldest or merge.

Staggered ghost start: offset older ghosts startTick to appear later, or use original startTick.

Ghost opacity / hit immunity window: optionally add short grace period after spawn.

Difficulty ramp: after every k runs, increase obstacle density or speed (tick rate slightly up).

Undo/Retry: allow "clear ghosts" or "soft reset" for casual players.

🏗 Architecture & File Structure
/echo-world
  /pages
    index.tsx        // main game page
  /components
    GameCanvas.tsx   // canvas/ascii renderer
    HUD.tsx          // run number, ghost count, controls
    Settings.tsx
  /lib
    gameLoop.ts      // tick loop and scheduler
    worldGen.ts      // level parsing & helpers
    state.ts         // Zustand store or context
    ghostsStorage.ts // localStorage helpers
    types.ts
  /styles
    globals.css
  /public
    sound/           // optional sounds
  package.json
  tsconfig.json
  README.md
✅ Dependencies (suggested)

next (latest)

react, react-dom

typescript

zustand (or useReducer / React Context) — for global game state (optional)

uuid — id generation

classnames (optional)

jest + ts-jest for unit tests (optional)

Styling: tailwindcss or plain CSS (Monospace font)

You can keep dependencies minimal: just Next.js + React + TypeScript + uuid.

🧾 UI / UX Details (ASCII style)

Renderer: <canvas> or a <pre> block with a monospace font. For simplicity, implement first with <pre> and string updates; later switch to <canvas> if perf needed.

HUD: top shows Run #, Ghosts: N, Tick: T, Deaths: D. Bottom shows small controls help: A ←, D →, SPACE jump.

Visual ghost effect: render ghosts as lowercase e with lower opacity (CSS opacity: 0.4) or dim color. Player @ bright. Obstacles color-coded (CSS classes).

Sound: optional small SFX (jump, death) using WebAudio — keep optional.

🔒 Persistence & Save

Use localStorage key echoWorld:ghostsV1 to store compressed ghosts (JSON).

Save on death and periodically (every 5s).

Provide UI button: Clear ghosts.

🧪 Tests & Acceptance Criteria

Unit tests for:

recordRun() collects RunTick[] correctly for a simulated input sequence.

replayGhost() returns positions matching recorded run for given tick offsets.

collisionDetection() returns death when player and ghost share the same x.

worldParsing() creates world tiles array of expected width.

Acceptance:

Player can move and jump; obstacles block correctly.

When player dies, a ghost appears and replays the recorded positions.

Ghosts persist across reloads.

Ghosts can kill the player on overlap.

UI shows ghost count and run number.

⚙️ Implementation Notes & Tips

Start simple: use <pre> and update the displayed string each render. Example:

const display = world.tiles.split('').map((c,i) => {
  if (i === player.x) return '@';
  const ghostAt = ghosts.find(g => ghostPositionAt(g, tick) === i);
  if (ghostAt) return 'E';
  return world.tiles[i];
}).join('');

For consistent timing, use fixed timestep loop described above. Do not rely on setInterval alone.

Keep tick-based inputs: capture keydown/keyup into input state; apply on next tick.

Compress ghost tick data: store only x positions (and jump state) per tick; drop redundant ticks if position unchanged for > n ticks (optional).

For long-term scaling, consider server saving or user accounts, but this is optional.

🔧 Example: Minimal world and run sample

world string (width = 30)

"..................#..^....$....."

sample run ticks (first 8 ticks)

[
  {"x":0,"action":"none"},
  {"x":1,"action":"right"},
  {"x":2,"action":"right"},
  {"x":3,"action":"jump"},
  {"x":4,"action":"right"},
  {"x":5,"action":"right"},
  {"x":6,"action":"right"},
  {"x":7,"action":"none"}
]

summary


Build a Next.js + TypeScript single-page app called Echo World. Render a 1D ASCII world in a <pre> tag using monospace font. Implement a fixed 12 ticks/sec game loop (use requestAnimationFrame + fixed timestep). Player (@) has integer position x and can move left/right and jump. Obstacles (#) block movement, spikes (^) kill, goal ($) completes level. Record every run as RunTick[] (position + action per tick). On player death, convert the run into a Ghost object and persist to localStorage. Ghosts replay their position each tick and can kill player on overlap. Provide UI for run count, ghost count, clear ghosts button. Use Zustand or React context for game state. Provide unit tests for record/replay and collision. Keep styles minimal with monospace. Output complete file list and code for each file. Use comments and keep code modular.

