import type { SceneDef } from '../../types/game'

export const cozyBedroomScene: SceneDef = {
  id: 'cozy-bedroom-night',
  worldId: 'cozy-bedroom',
  title: 'Cozy Bedroom',
  background: 'cozy-bedroom',
  animalPool: ['kitten', 'teddy', 'bunny', 'puppy', 'dino', 'chipmunk', 'duckling'],
  hidingSpots: [
    { id: 'pillow', x: 18, y: 42, width: 16, height: 18, animation: 'slide-up', label: 'Pillow' },
    { id: 'blanket', x: 38, y: 48, width: 22, height: 20, animation: 'slide-left', label: 'Blanket' },
    { id: 'toy-chest', x: 68, y: 58, width: 18, height: 20, animation: 'hinge-open', label: 'Toy chest' },
    { id: 'wardrobe', x: 78, y: 22, width: 16, height: 34, animation: 'hinge-open', label: 'Wardrobe' },
    { id: 'nightstand', x: 8, y: 52, width: 12, height: 18, animation: 'fade-pop', label: 'Nightstand' },
    { id: 'laundry-basket', x: 58, y: 62, width: 12, height: 16, animation: 'slide-up', label: 'Laundry' },
    { id: 'curtain', x: 48, y: 12, width: 14, height: 28, animation: 'slide-left', label: 'Curtain' },
    { id: 'bookshelf', x: 4, y: 18, width: 14, height: 28, animation: 'fade-pop', label: 'Bookshelf' },
    { id: 'rug-corner', x: 28, y: 72, width: 16, height: 12, animation: 'slide-up', label: 'Rug' },
    { id: 'under-bed', x: 22, y: 64, width: 20, height: 12, animation: 'slide-left', label: 'Under bed' },
  ],
}
