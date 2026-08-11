import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/client'
import { PageHeader, Spinner, StatTile, StatusBadge, money } from '../../components/ui/Ui.jsx'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    Promise.allSettled([
      api.get('/api/admin/stats/users'),
      api.get('/api/admin/stats/catalog'),
      api.get('/api/admin/stats/orders'),
    ]).then(([users, catalog, orders]) => {
      setStats({
        users: users.status === 'fulfilled' ? users.value.data : null,
        catalog: catalog.status === 'fulfilled' ? catalog.value.data : null,
        orders: orders.status === 'fulfilled' ? orders.value.data : null,
      })
    })
  }, [])

  if (!stats) return <Spinner />

  return (
    <div>
      <PageHeader title="Marketplace overview" subtitle="Everything happening across Lumina" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Buyers" value={stats.users?.totalBuyers ?? '—'} icon="🛍️" />
        <StatTile label="Shop owners" value={stats.users?.totalShopOwners ?? '—'} icon="🏪"
          tint="from-sky-200/60 to-violet-100/60" />
        <StatTile label="Shops" value={stats.catalog?.totalShops ?? '—'} icon="🏬"
          tint="from-emerald-100/60 to-sky-100/60" />
        <StatTile label="Products" value={stats.catalog?.totalProducts ?? '—'} icon="🎁"
          tint="from-rose-100/60 to-peach-100/60" />
        <StatTile label="Orders" value={stats.orders?.totalOrders ?? '—'} icon="📦"
          tint="from-amber-100/60 to-rose-100/60" />
        <StatTile label="Revenue" value={stats.orders ? money(stats.orders.totalRevenue) : '—'} icon="💰"
          tint="from-emerald-100/60 to-mint-100/60" />
        <StatTile
          label="Pending approvals"
          value={stats.users?.pendingApprovals ?? '—'}
          icon="⏳"
          tint="from-violet-200/60 to-fuchsia-100/60"
        />
        <Link to="/admin/approvals" className="glass grid place-items-center p-5 text-center transition hover:-translate-y-1 hover:shadow-glass-lg">
          <div>
            <div className="text-2xl">✅</div>
            <div className="mt-1 text-sm font-bold text-violet-500">Review approvals →</div>
          </div>
        </Link>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {stats.orders?.ordersByStatus && Object.keys(stats.orders.ordersByStatus).length > 0 && (
          <div className="glass p-6">
            <h2 className="mb-4 font-extrabold text-slate-700">Orders by status</h2>
            <div className="space-y-2">
              {Object.entries(stats.orders.ordersByStatus).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between rounded-xl bg-white/50 px-4 py-2.5">
                  <StatusBadge status={status} />
                  <span className="font-extrabold text-slate-700">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {stats.catalog?.productsPerCategory && Object.keys(stats.catalog.productsPerCategory).length > 0 && (
          <div className="glass p-6">
            <h2 className="mb-4 font-extrabold text-slate-700">Products per category</h2>
            <div className="space-y-2">
              {Object.entries(stats.catalog.productsPerCategory).map(([cat, count]) => (
                <div key={cat} className="flex items-center justify-between rounded-xl bg-white/50 px-4 py-2.5">
                  <span className="text-sm font-semibold text-slate-600">{cat}</span>
                  <span className="font-extrabold text-slate-700">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
