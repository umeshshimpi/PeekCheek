import { X } from 'lucide-react'
import { motion } from 'framer-motion'
import { sound } from '../utils/sound'

type Props = {
  onUnlock: () => void
  onRestore: () => void
  onClose: () => void
}

/**
 * Clean purchase UI structured for RevenueCat wiring later.
 * Product id placeholder: peekcheek_full_unlock
 */
export function UnlockModal({ onUnlock, onRestore, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="bg-gradient-to-br from-cyan-400 via-teal-400 to-blue-500 px-6 pb-8 pt-6 text-white">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/25"
            aria-label="Close"
          >
            <X size={24} />
          </button>
          <p className="text-sm font-semibold uppercase tracking-wide text-white/90">Full Unlock</p>
          <h2 className="mt-1 text-3xl font-black">Ocean Reef + More!</h2>
          <p className="mt-2 text-base text-white/95">One purchase unlocks every peek-a-boo world.</p>
          <p className="mt-4 inline-flex rounded-full bg-white/25 px-4 py-2 text-2xl font-black">$3.99</p>
        </div>

        <div className="space-y-3 p-6">
          <ul className="space-y-2 text-base font-semibold text-slate-700">
            <li>🐠 Ocean Reef world</li>
            <li>⭐ Future worlds included</li>
            <li>🔒 No ads · No tracking</li>
          </ul>

          <button
            type="button"
            data-product-id="peekcheek_full_unlock"
            onClick={() => {
              sound.success()
              // RevenueCat: Purchases.purchasePackage(fullUnlockPackage)
              onUnlock()
            }}
            className="flex h-16 w-full items-center justify-center rounded-2xl bg-teal-500 text-xl font-black text-white shadow-lg active:scale-[0.98]"
          >
            Unlock All Worlds
          </button>

          <button
            type="button"
            onClick={() => {
              sound.tap()
              // RevenueCat: Purchases.restorePurchases()
              onRestore()
            }}
            className="flex h-14 w-full items-center justify-center rounded-2xl bg-slate-100 text-lg font-bold text-slate-600 active:scale-[0.98]"
          >
            Restore Purchases
          </button>
        </div>
      </motion.div>
    </div>
  )
}
