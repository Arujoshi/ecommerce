import { motion } from 'framer-motion'

const STEPS = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED']
const LABELS = { PENDING: 'Placed', PAID: 'Paid', SHIPPED: 'Shipped', DELIVERED: 'Delivered' }
const ICONS = { PENDING: '📝', PAID: '💳', SHIPPED: '📦', DELIVERED: '🎉' }

export default function StatusTimeline({ status }) {
  if (status === 'CANCELLED') {
    return (
      <div className="rounded-xl bg-rose-50/80 px-4 py-3 text-sm font-semibold text-rose-500">
        This order was cancelled.
      </div>
    )
  }
  const activeIdx = STEPS.indexOf(status)

  return (
    <div className="flex items-center">
      {STEPS.map((step, i) => (
        <div key={step} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-1">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.08 }}
              className={`grid h-10 w-10 place-items-center rounded-full text-base shadow-sm ${
                i <= activeIdx
                  ? 'bg-gradient-to-br from-violet-400 to-sky-400 text-white'
                  : 'bg-white/70 text-slate-300'
              }`}
            >
              {ICONS[step]}
            </motion.div>
            <span
              className={`text-xs font-bold ${i <= activeIdx ? 'text-violet-600' : 'text-slate-400'}`}
            >
              {LABELS[step]}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div className="mx-2 mb-5 h-1 flex-1 overflow-hidden rounded-full bg-white/60">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: i < activeIdx ? '100%' : '0%' }}
                transition={{ delay: 0.2 + i * 0.08, duration: 0.4 }}
                className="h-full rounded-full bg-gradient-to-r from-violet-400 to-sky-400"
              />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
