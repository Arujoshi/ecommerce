import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import api, { errMsg } from '../../api/client'
import { PageHeader, Spinner, EmptyState, StatusBadge } from '../../components/ui/Ui.jsx'

export default function AdminShops() {
  const [shops, setShops] = useState(null)

  const load = () => {
    api.get('/api/admin/shops')
      .then(({ data }) => setShops(data))
      .catch(() => setShops([]))
  }

  useEffect(load, [])

  const setStatus = async (shop, status) => {
    try {
      await api.put(`/api/admin/shops/${shop.id}/status`, null, { params: { status } })
      toast.success(`${shop.name} is now ${status.toLowerCase()}`)
      load()
    } catch (err) {
      toast.error(errMsg(err))
    }
  }

  if (shops === null) return <Spinner />

  return (
    <div>
      <PageHeader title="Shops" subtitle="Suspend a shop to hide all its products instantly" />

      {shops.length === 0 ? (
        <EmptyState icon="🏪" title="No shops yet" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shops.map((s) => (
            <div key={s.id} className="glass flex flex-col p-6">
              <div className="flex items-start justify-between gap-2">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-violet-100 to-sky-100 text-xl">
                  🏬
                </div>
                <StatusBadge status={s.status} />
              </div>
              <h3 className="mt-3 font-extrabold text-slate-700">{s.name}</h3>
              <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-400">{s.description}</p>
              <div className="mt-4">
                {s.status === 'ACTIVE' ? (
                  <button
                    onClick={() => setStatus(s, 'SUSPENDED')}
                    className="w-full rounded-xl bg-rose-50/80 px-4 py-2 text-sm font-bold text-rose-500 transition hover:bg-rose-100"
                  >
                    Suspend shop
                  </button>
                ) : (
                  <button onClick={() => setStatus(s, 'ACTIVE')} className="btn-gradient w-full !py-2 text-sm">
                    Reactivate shop
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
