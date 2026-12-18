import type { SceneDef } from '../types/game'

export type SurpriseMotion = 'float' | 'flutter' | 'burst' | 'rise' | 'pop' | 'spin' | 'bounce' | 'puff'
export type SurpriseSound =
  | 'whistle'
  | 'flutter'
  | 'chime'
  | 'jingle'
  | 'rainbow'
  | 'bounce'
  | 'achoo'
  | 'bubbles'
  | 'pop'

export type SurpriseDef = {
  id: string
  emojis: string[]
  motion: SurpriseMotion
  sound: SurpriseSound
  /** Omit to allow in every world. */
  scenes?: SceneDef['background'][]
}

const LAND: SceneDef['background'][] = ['sunny-farm', 'cozy-bedroom', 'mountain-meadow']
const OUTDOORS: SceneDef['background'][] = ['sunny-farm', 'mountain-meadow']

export const SURPRISES: SurpriseDef[] = [
  { id: 'balloon', emojis: ['🎈'], motion: 'float', sound: 'whistle', scenes: LAND },
  { id: 'butterfly', emojis: ['🦋'], motion: 'flutter', sound: 'flutter', scenes: OUTDOORS },
  { id: 'sparkles', emojis: ['✨', '⭐', '✨', '🌟', '✨', '⭐'], motion: 'burst', sound: 'chime' },
  { id: 'notes', emojis: ['🎵', '🎶', '🎵', '🎶'], motion: 'rise', sound: 'jingle' },
  { id: 'rainbow', emojis: ['🌈'], motion: 'pop', sound: 'rainbow' },
  { id: 'ball', emojis: ['⚽'], motion: 'bounce', sound: 'bounce', scenes: LAND },
  { id: 'sneeze', emojis: ['💨'], motion: 'puff', sound: 'achoo', scenes: LAND },
  { id: 'leaves', emojis: ['🍃', '🍂', '🍃', '🍂', '🍃'], motion: 'burst', sound: 'flutter', scenes: OUTDOORS },
  { id: 'sunflower', emojis: ['🌻'], motion: 'pop', sound: 'pop', scenes: OUTDOORS },
  { id: 'sock', emojis: ['🧦'], motion: 'spin', sound: 'whistle', scenes: ['cozy-bedroom'] },
  { id: 'night-stars', emojis: ['⭐', '🌙', '⭐', '✨', '⭐'], motion: 'rise', sound: 'chime', scenes: ['cozy-bedroom'] },
  { id: 'bubbles', emojis: ['🫧', '🫧', '🫧', '🫧', '🫧'], motion: 'rise', sound: 'bubbles', scenes: ['ocean-reef'] },
  { id: 'starfish', emojis: ['🌟'], motion: 'spin', sound: 'pop', scenes: ['ocean-reef'] },
  { id: 'pearl', emojis: ['🫧', '💎', '🫧'], motion: 'burst', sound: 'bubbles', scenes: ['ocean-reef'] },
]

export function pickSurprise(background: SceneDef['background'], avoidId?: string): SurpriseDef {
  const pool = SURPRISES.filter((s) => (!s.scenes || s.scenes.includes(background)) && s.id !== avoidId)
  return pool[Math.floor(Math.random() * pool.length)]
}
