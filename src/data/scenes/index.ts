import type { SceneDef, WorldDef } from '../../types/game'
import { cozyBedroomScene } from './cozyBedroom'
import { oceanReefScene } from './oceanReef'
import { sunnyFarmScene } from './sunnyFarm'

export const SCENES: Record<string, SceneDef> = {
  [sunnyFarmScene.id]: sunnyFarmScene,
  [cozyBedroomScene.id]: cozyBedroomScene,
  [oceanReefScene.id]: oceanReefScene,
}

export const WORLDS: WorldDef[] = [
  {
    id: 'sunny-farm',
    name: 'Sunny Farm',
    emoji: '🌻',
    gradient: 'from-amber-300 via-lime-300 to-sky-300',
    locked: false,
    priceLabel: 'Free',
    sceneId: sunnyFarmScene.id,
  },
  {
    id: 'cozy-bedroom',
    name: 'Cozy Bedroom',
    emoji: '🌙',
    gradient: 'from-indigo-300 via-violet-300 to-pink-300',
    locked: false,
    priceLabel: 'Free',
    sceneId: cozyBedroomScene.id,
  },
  {
    id: 'ocean-reef',
    name: 'Ocean Reef',
    emoji: '🐠',
    gradient: 'from-cyan-400 via-teal-400 to-blue-500',
    locked: true,
    priceLabel: '$3.99',
    sceneId: oceanReefScene.id,
  },
]

export function getScene(sceneId: string): SceneDef {
  const scene = SCENES[sceneId]
  if (!scene) throw new Error(`Unknown scene: ${sceneId}`)
  return scene
}
