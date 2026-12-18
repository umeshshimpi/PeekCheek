import type { AnimalDef, AnimalId } from '../types/game'

export const ANIMALS: Record<AnimalId, AnimalDef> = {
  chipmunk: { id: 'chipmunk', name: 'Chipmunk', color: '#c47a3a', soundCue: 'squeak' },
  puppy: { id: 'puppy', name: 'Puppy', color: '#d4a574', soundCue: 'bark' },
  kitten: { id: 'kitten', name: 'Kitten', color: '#f5c16c', soundCue: 'meow' },
  duckling: { id: 'duckling', name: 'Duckling', color: '#f6d860', soundCue: 'quack' },
  dino: { id: 'dino', name: 'Baby Dino', color: '#7bc67e', soundCue: 'roar' },
  teddy: { id: 'teddy', name: 'Teddy', color: '#b9896a', soundCue: 'boing' },
  bunny: { id: 'bunny', name: 'Bunny', color: '#f2d5d5', soundCue: 'hop' },
  frog: { id: 'frog', name: 'Froggy', color: '#6fbf73', soundCue: 'ribbit' },
}

export const ALL_ANIMAL_IDS = Object.keys(ANIMALS) as AnimalId[]
