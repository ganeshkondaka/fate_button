import { Ghost } from './types';
import { STORAGE_KEY, GHOST_CAP } from './constants';

// Guard for SSR — localStorage only exists in the browser
const canStore = (): boolean =>
  typeof window !== 'undefined' && typeof localStorage !== 'undefined';

/**
 * Load all persisted ghosts from localStorage.
 * Returns an empty array if storage is unavailable or data is corrupted.
 */
export function loadGhosts(): Ghost[] {
  if (!canStore()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Ghost[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Persist ghosts to localStorage, pruning to GHOST_CAP (removes oldest by createdAt).
 */
export function saveGhosts(ghosts: Ghost[]): void {
  if (!canStore()) return;
  try {
    const pruned = pruneGhosts(ghosts);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pruned));
  } catch {
    // Quota exceeded or private browsing — silently ignore
  }
}

/** Remove all persisted ghosts. */
export function clearGhosts(): void {
  if (!canStore()) return;
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Add a new ghost to the list, prune if over cap, and persist.
 * Returns the updated (pruned) ghost array.
 */
export function addAndSaveGhost(ghosts: Ghost[], newGhost: Ghost): Ghost[] {
  const updated = [...ghosts, newGhost];
  const pruned  = pruneGhosts(updated);
  saveGhosts(pruned);
  return pruned;
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

function pruneGhosts(ghosts: Ghost[]): Ghost[] {
  if (ghosts.length <= GHOST_CAP) return ghosts;
  // Sort by createdAt ascending, keep newest GHOST_CAP
  const sorted = [...ghosts].sort(
    (a, b) => a.runMeta.createdAt - b.runMeta.createdAt,
  );
  return sorted.slice(sorted.length - GHOST_CAP);
}
