import type { GameProgress, WorldId } from '../types/game'

const STORAGE_KEY = 'peekcheek-progress-v1'

const DEFAULT_PROGRESS: GameProgress = {
  unlockedWorlds: ['sunny-farm', 'cozy-bedroom'],
  soundMuted: false,
  starsByScene: {},
  fullUnlockPurchased: false,
}

export function loadProgress(): GameProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_PROGRESS, unlockedWorlds: [...DEFAULT_PROGRESS.unlockedWorlds] }
    const parsed = JSON.parse(raw) as Partial<GameProgress>
    return {
      unlockedWorlds: parsed.unlockedWorlds ?? [...DEFAULT_PROGRESS.unlockedWorlds],
      soundMuted: parsed.soundMuted ?? false,
      starsByScene: parsed.starsByScene ?? {},
      fullUnlockPurchased: parsed.fullUnlockPurchased ?? false,
    }
  } catch {
    return { ...DEFAULT_PROGRESS, unlockedWorlds: [...DEFAULT_PROGRESS.unlockedWorlds] }
  }
}

export function saveProgress(progress: GameProgress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
}

export function unlockAllWorlds(progress: GameProgress): GameProgress {
  const next: GameProgress = {
    ...progress,
    fullUnlockPurchased: true,
    unlockedWorlds: Array.from(
      new Set<WorldId>([...progress.unlockedWorlds, 'sunny-farm', 'cozy-bedroom', 'ocean-reef']),
    ),
  }
  saveProgress(next)
  return next
}

export function setSceneStars(progress: GameProgress, sceneId: string, stars: number): GameProgress {
  const current = progress.starsByScene[sceneId] ?? 0
  if (stars <= current) return progress
  const next = {
    ...progress,
    starsByScene: { ...progress.starsByScene, [sceneId]: stars },
  }
  saveProgress(next)
  return next
}

export function setSoundMuted(progress: GameProgress, muted: boolean): GameProgress {
  const next = { ...progress, soundMuted: muted }
  saveProgress(next)
  return next
}
