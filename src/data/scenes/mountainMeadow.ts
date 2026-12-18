import type { SceneDef } from '../../types/game'

export const mountainMeadowScene: SceneDef = {
  id: 'mountain-meadow-valley',
  worldId: 'mountain-meadow',
  title: 'Mountain Meadow',
  background: 'mountain-meadow',
  animalPool: ['bunny', 'chipmunk', 'puppy', 'kitten', 'teddy', 'frog', 'duckling', 'dino'],
  hidingSpots: [
    { id: 'pine-tree', x: 6, y: 20, width: 14, height: 30, animation: 'fade-pop', label: 'Pine tree' },
    { id: 'cabin-door', x: 26, y: 30, width: 16, height: 28, animation: 'hinge-open', label: 'Cabin' },
    { id: 'tent-flap', x: 74, y: 34, width: 16, height: 26, animation: 'slide-left', label: 'Tent' },
    { id: 'lake-rock', x: 46, y: 48, width: 14, height: 18, animation: 'slide-up', label: 'Lake rock' },
    { id: 'boulder', x: 8, y: 54, width: 14, height: 18, animation: 'fade-pop', label: 'Boulder' },
    { id: 'sheep-flock', x: 58, y: 56, width: 14, height: 16, animation: 'slide-up', label: 'Sheep' },
    { id: 'campfire', x: 82, y: 56, width: 12, height: 16, animation: 'fade-pop', label: 'Campfire' },
    { id: 'berry-bush', x: 36, y: 62, width: 12, height: 14, animation: 'slide-left', label: 'Berry bush' },
    { id: 'fallen-log', x: 20, y: 64, width: 14, height: 14, animation: 'slide-up', label: 'Fallen log' },
  ],
}
