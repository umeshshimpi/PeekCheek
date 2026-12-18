import type { AnimalId, GameProgress, WorldId } from '../types/game'

const STORAGE_KEY = 'peekcheek-progress-v1'

const DEFAULT_PROGRESS: GameProgress = {
  unlockedWorlds: ['sunny-farm', 'cozy-bedroom', 'mountain-meadow'],
  soundMuted: false,
  starsByScene: {},
  foundAnimals: [],
  fullUnlockPurchased: false,
}

const FREE_WORLDS: WorldId[] = ['sunny-farm', 'cozy-bedroom', 'mountain-meadow']

export function loadProgress(): GameProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_PROGRESS, unlockedWorlds: [...DEFAULT_PROGRESS.unlockedWorlds] }
    const parsed = JSON.parse(raw) as Partial<GameProgress>
    const unlocked = Array.from(
      new Set<WorldId>([...(parsed.unlockedWorlds ?? []), ...FREE_WORLDS]),
    )
    return {
      unlockedWorlds: unlocked,
      soundMuted: parsed.soundMuted ?? false,
      starsByScene: parsed.starsByScene ?? {},
      foundAnimals: parsed.foundAnimals ?? [],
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
      new Set<WorldId>([
        ...progress.unlockedWorlds,
        'sunny-farm',
        'cozy-bedroom',
        'mountain-meadow',
        'ocean-reef',
      ]),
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

export function unlockAnimalStickers(progress: GameProgress, animals: AnimalId[]): GameProgress {
  const merged = Array.from(new Set([...progress.foundAnimals, ...animals]))
  if (merged.length === progress.foundAnimals.length) return progress
  const next = { ...progress, foundAnimals: merged }
  saveProgress(next)
  return next
}

export function setSoundMuted(progress: GameProgress, muted: boolean): GameProgress {
  const next = { ...progress, soundMuted: muted }
  saveProgress(next)
  return next
}

/** Always win: 3★ no hints, 2★ one hint, 1★ two+ hints. */
export function starsFromHints(hintsUsed: number): number {
  if (hintsUsed <= 0) return 3
  if (hintsUsed === 1) return 2
  return 1
}
