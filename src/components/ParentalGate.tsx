import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { motion } from 'framer-motion'
import { randomInt } from '../utils/random'
import { sound } from '../utils/sound'

type Props = {
  onPass: () => void
  onClose: () => void
  title?: string
}

export function ParentalGate({ onPass, onClose, title = 'Parents Only' }: Props) {
  const problem = useMemo(() => {
    const a = randomInt(8, 14)
    const b = randomInt(3, 9)
    return { a, b, answer: a + b }
  }, [])

  const [value, setValue] = useState('')
  const [error, setError] = useState(false)

  const submit = () => {
    const n = Number(value)
    if (n === problem.answer) {
      sound.success()
      onPass()
      return
    }
    sound.lock()
    setError(true)
    setValue('')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600"
          aria-label="Close"
        >
          <X size={24} />
        </button>

        <p className="pr-10 text-lg font-bold text-slate-700">{title}</p>
        <p className="mt-1 text-sm text-slate-500">Solve to continue</p>

        <div className="mt-6 rounded-2xl bg-amber-50 px-4 py-6 text-center">
          <p className="text-4xl font-black text-amber-700">
            {problem.a} + {problem.b} = ?
          </p>
        </div>

        <input
          type="tel"
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          onChange={(e) => {
            setError(false)
            setValue(e.target.value.replace(/\D/g, '').slice(0, 3))
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit()
          }}
          placeholder="Answer"
          className="mt-4 h-16 w-full rounded-2xl border-4 border-amber-200 bg-white px-4 text-center text-3xl font-bold text-slate-800 outline-none focus:border-amber-400"
          autoFocus
        />

        {error && <p className="mt-2 text-center text-sm font-semibold text-rose-500">Try again!</p>}

        <button
          type="button"
          onClick={submit}
          className="mt-4 flex h-16 w-full items-center justify-center rounded-2xl bg-amber-400 text-xl font-black text-amber-950 shadow-md active:scale-[0.98]"
        >
          Continue
        </button>
      </motion.div>
    </div>
  )
}
