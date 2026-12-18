import { X } from 'lucide-react'
import { motion } from 'framer-motion'

type Props = {
  onClose: () => void
}

export function PrivacyModal({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative max-h-[80vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600"
          aria-label="Close"
        >
          <X size={24} />
        </button>

        <h2 className="pr-12 text-2xl font-black text-slate-800">Privacy Policy</h2>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
          <p>
            PeekCheek is built for kids. We do <strong>not</strong> collect personal information,
            analytics, advertising IDs, or location data.
          </p>
          <p>
            Game progress (unlocked worlds, stars, and sound preference) stays on this device in
            local storage only.
          </p>
          <p>
            In-app purchases (when enabled) are handled by the App Store / Google Play. We never see
            your payment details.
          </p>
          <p>No accounts. No chat. No third-party trackers.</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 flex h-14 w-full items-center justify-center rounded-2xl bg-sky-400 text-lg font-black text-sky-950"
        >
          Got it
        </button>
      </motion.div>
    </div>
  )
}
