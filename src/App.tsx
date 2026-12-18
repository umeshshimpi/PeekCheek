import { useEffect, useState } from 'react'
import type { AppScreen, GameProgress } from './types/game'
import { HomeScreen } from './components/HomeScreen'
import { ParentalGate } from './components/ParentalGate'
import { PrivacyModal } from './components/PrivacyModal'
import { ScenePlayer } from './components/ScenePlayer'
import { UnlockModal } from './components/UnlockModal'
import {
  loadProgress,
  setSceneStars,
  setSoundMuted,
  unlockAllWorlds,
  unlockAnimalStickers,
} from './utils/storage'
import { installAudioUnlock, setMuted, sound } from './utils/sound'

type GatePurpose = 'unlock' | 'privacy' | null

export default function App() {
  const [progress, setProgress] = useState<GameProgress>(() => loadProgress())
  const [screen, setScreen] = useState<AppScreen>({ name: 'home' })
  const [gatePurpose, setGatePurpose] = useState<GatePurpose>(null)
  const [showUnlock, setShowUnlock] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)

  useEffect(() => {
    installAudioUnlock()
    setMuted(loadProgress().soundMuted)
  }, [])

  useEffect(() => {
    setMuted(progress.soundMuted)
  }, [progress.soundMuted])

  const toggleMute = () => {
    setProgress((prev) => setSoundMuted(prev, !prev.soundMuted))
  }

  const handleGatePass = () => {
    const purpose = gatePurpose
    setGatePurpose(null)
    if (purpose === 'unlock') setShowUnlock(true)
    if (purpose === 'privacy') setShowPrivacy(true)
  }

  return (
    <div className="h-full w-full overflow-hidden">
      {screen.name === 'home' && (
        <HomeScreen
          progress={progress}
          onPlayWorld={(_worldId, sceneId) => {
            setScreen({ name: 'scene', sceneId, worldId: _worldId })
          }}
          onLockedWorld={() => setGatePurpose('unlock')}
          onToggleMute={toggleMute}
          onOpenPrivacy={() => setGatePurpose('privacy')}
        />
      )}

      {screen.name === 'scene' && (
        <ScenePlayer
          sceneId={screen.sceneId}
          progress={progress}
          onToggleMute={toggleMute}
          onHome={() => setScreen({ name: 'home' })}
          onComplete={(sceneId, stars, foundThisRound) => {
            setProgress((prev) => {
              const withStars = setSceneStars(prev, sceneId, stars)
              return unlockAnimalStickers(withStars, foundThisRound)
            })
          }}
        />
      )}

      {gatePurpose && (
        <ParentalGate onPass={handleGatePass} onClose={() => setGatePurpose(null)} />
      )}

      {showUnlock && (
        <UnlockModal
          onClose={() => setShowUnlock(false)}
          onUnlock={() => {
            const next = unlockAllWorlds(progress)
            setProgress(next)
            setShowUnlock(false)
            sound.celebrate()
          }}
          onRestore={() => {
            const stored = loadProgress()
            if (stored.fullUnlockPurchased) {
              setProgress(stored)
              sound.success()
              setShowUnlock(false)
            } else {
              sound.lock()
            }
          }}
        />
      )}

      {showPrivacy && <PrivacyModal onClose={() => setShowPrivacy(false)} />}
    </div>
  )
}
