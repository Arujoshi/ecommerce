import { motion } from 'framer-motion'

export function GlassCard({ children, className = '', ...rest }) {
  return (
    <div className={`glass p-6 ${className}`} {...rest}>
      {children}
    </div>
  )
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">{title}</h1>
        {subtitle && <p className="mt-1 text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-slate-500">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-500" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  )
}

export function EmptyState({ icon = '🌸', title, hint, action }) {
  return (
    <div className="glass flex flex-col items-center gap-2 px-6 py-16 text-center">
      <span className="text-4xl">{icon}</span>
      <h3 className="text-lg font-bold text-slate-700">{title}</h3>
      {hint && <p className="max-w-md text-sm text-slate-500">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}

const STATUS_STYLES = {
  PENDING: 'bg-amber-100/80 text-amber-600',
  PAID: 'bg-sky-100/80 text-sky-600',
  SHIPPED: 'bg-violet-100/80 text-violet-600',
  DELIVERED: 'bg-emerald-100/80 text-emerald-600',
  CANCELLED: 'bg-rose-100/80 text-rose-500',
  ACTIVE: 'bg-emerald-100/80 text-emerald-600',
  SUSPENDED: 'bg-rose-100/80 text-rose-500',
  REJECTED: 'bg-rose-100/80 text-rose-500',
  DISABLED: 'bg-slate-200/80 text-slate-500',
}

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${
        STATUS_STYLES[status] || 'bg-slate-100 text-slate-500'
      }`}
    >
      {status}
    </span>
  )
}

export function StatTile({ label, value, icon, tint = 'from-violet-200/60 to-sky-100/60' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass bg-gradient-to-br ${tint} p-5`}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-500">{label}</span>
        <span className="text-xl">{icon}</span>
      </div>
      <div className="mt-2 text-3xl font-extrabold text-slate-800">{value}</div>
    </motion.div>
  )
}

export const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, ease: 'easeOut' },
}

export const staggerGrid = {
  animate: { transition: { staggerChildren: 0.06 } },
}

export const gridItem = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

export const money = (n) => `$${Number(n).toFixed(2)}`

export const PLACEHOLDER_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ede9fe"/><stop offset=".5" stop-color="#e0f2fe"/><stop offset="1" stop-color="#fce7f3"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><text x="400" y="315" font-family="sans-serif" font-size="48" fill="#a78bfa" text-anchor="middle">✦</text></svg>`,
  )
