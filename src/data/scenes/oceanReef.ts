import type { SceneDef } from '../../types/game'

export const oceanReefScene: SceneDef = {
  id: 'ocean-reef-cove',
  worldId: 'ocean-reef',
  title: 'Ocean Reef',
  background: 'ocean-reef',
  animalPool: ['dino', 'frog', 'duckling', 'bunny', 'kitten', 'chipmunk', 'teddy', 'puppy'],
  hidingSpots: [
    { id: 'coral-cave', x: 10, y: 48, width: 18, height: 24, animation: 'fade-pop', label: 'Coral cave' },
    { id: 'giant-shell', x: 34, y: 58, width: 16, height: 18, animation: 'hinge-open', label: 'Shell' },
    { id: 'seaweed', x: 54, y: 42, width: 12, height: 28, animation: 'slide-left', label: 'Seaweed' },
    { id: 'treasure-chest', x: 70, y: 56, width: 18, height: 20, animation: 'hinge-open', label: 'Treasure' },
    { id: 'rock-arch', x: 78, y: 28, width: 16, height: 24, animation: 'slide-up', label: 'Rock arch' },
    { id: 'anemone', x: 22, y: 68, width: 12, height: 14, animation: 'fade-pop', label: 'Anemone' },
    { id: 'ship-wheel', x: 46, y: 22, width: 14, height: 18, animation: 'slide-left', label: 'Ship wheel' },
    { id: 'bubble-rock', x: 62, y: 34, width: 12, height: 16, animation: 'slide-up', label: 'Bubble rock' },
  ],
}
