import type { SceneDef } from '../../types/game'

export const sunnyFarmScene: SceneDef = {
  id: 'sunny-farm-yard',
  worldId: 'sunny-farm',
  title: 'Sunny Farm',
  background: 'sunny-farm',
  animalPool: ['chipmunk', 'puppy', 'duckling', 'bunny', 'frog', 'kitten', 'teddy'],
  hidingSpots: [
    { id: 'barn-door', x: 6, y: 28, width: 16, height: 32, animation: 'hinge-open', label: 'Barn door' },
    { id: 'hay-bale', x: 24, y: 58, width: 14, height: 18, animation: 'slide-up', label: 'Hay bale' },
    { id: 'apple-tree', x: 42, y: 22, width: 16, height: 22, animation: 'fade-pop', label: 'Apple tree' },
    { id: 'tractor-wheel', x: 62, y: 52, width: 14, height: 20, animation: 'slide-left', label: 'Tractor' },
    { id: 'watering-can', x: 78, y: 62, width: 12, height: 16, animation: 'fade-pop', label: 'Watering can' },
    { id: 'chicken-coop', x: 78, y: 30, width: 16, height: 22, animation: 'hinge-open', label: 'Chicken coop' },
    { id: 'flower-pot', x: 34, y: 68, width: 12, height: 14, animation: 'slide-up', label: 'Flower pot' },
    { id: 'fence-gate', x: 52, y: 64, width: 14, height: 16, animation: 'slide-left', label: 'Fence gate' },
    { id: 'milk-pail', x: 14, y: 66, width: 10, height: 14, animation: 'fade-pop', label: 'Milk pail' },
  ],
}
