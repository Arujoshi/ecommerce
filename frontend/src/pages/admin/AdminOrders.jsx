import { useEffect, useState } from 'react'
import api from '../../api/client'
import { PageHeader, Spinner, EmptyState, StatusBadge, money } from '../../components/ui/Ui.jsx'

export default function AdminOrders() {
  const [orders, setOrders] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    setOrders(null)
    api.get('/api/admin/orders', { params: statusFilter ? { status: statusFilter } : {} })
      .then(({ data }) => setOrders(data))
      .catch(() => setOrders([]))
  }, [statusFilter])

  return (
    <div>
      <PageHeader
        title="All orders"
        subtitle="Marketplace-wide order feed"
        action={
          <select className="input-glass !w-48" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        }
      />

      {orders === null ? (
        <Spinner />
      ) : orders.length === 0 ? (
        <EmptyState icon="📭" title="No orders match" />
      ) : (
        <div className="glass overflow-x-auto !p-0">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/60 text-xs uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3.5">Order</th>
                <th className="px-5 py-3.5">Buyer</th>
                <th className="px-5 py-3.5">Items</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Placed</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-white/40 transition hover:bg-white/40">
                  <td className="px-5 py-3.5 font-extrabold text-slate-700">#{o.id}</td>
                  <td className="px-5 py-3.5 text-slate-500">
                    {o.shippingName} <span className="text-xs text-slate-400">(user {o.buyerId})</span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-500">
                    {o.items.map((i) => `${i.productName} ×${i.quantity}`).join(', ')}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-slate-600">{money(o.totalAmount)}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={o.status} /></td>
                  <td className="px-5 py-3.5 text-slate-400">
                    {new Date(o.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
