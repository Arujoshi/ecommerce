import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import api, { errMsg } from '../../api/client'
import { PageHeader, Spinner, EmptyState } from '../../components/ui/Ui.jsx'

export default function AdminApprovals() {
  const [pending, setPending] = useState(null)

  const load = () => {
    api.get('/api/admin/users/pending')
      .then(({ data }) => setPending(data))
      .catch(() => setPending([]))
  }

  useEffect(load, [])

  const act = async (id, action) => {
    try {
      await api.put(`/api/admin/users/${id}/${action}`)
      toast.success(action === 'approve' ? 'Shop owner approved 🎉' : 'Application rejected')
      load()
    } catch (err) {
      toast.error(errMsg(err))
    }
  }

  if (pending === null) return <Spinner />

  return (
    <div>
      <PageHeader title="Shop owner approvals" subtitle="New sellers waiting for the green light" />

      {pending.length === 0 ? (
        <EmptyState icon="🎈" title="All caught up!" hint="No pending shop owner applications." />
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {pending.map((u) => (
              <motion.div
                key={u.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -40 }}
                className="glass flex flex-wrap items-center gap-4 p-5"
              >
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-violet-100 to-sky-100 text-xl">
                  🏪
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-slate-700">{u.fullName}</div>
                  <div className="text-sm text-slate-400">{u.email}</div>
                  <div className="text-xs text-slate-400">
                    Applied {new Date(u.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => act(u.id, 'approve')} className="btn-gradient !px-4 !py-2 text-sm">
                    ✓ Approve
                  </button>
                  <button
                    onClick={() => act(u.id, 'reject')}
                    className="rounded-xl bg-rose-50/80 px-4 py-2 text-sm font-bold text-rose-500 transition hover:bg-rose-100"
                  >
                    ✕ Reject
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
