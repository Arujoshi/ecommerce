import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import api, { errMsg } from '../../api/client'
import { PageHeader, Spinner, EmptyState, StatusBadge, money, staggerGrid, gridItem } from '../../components/ui/Ui.jsx'

const NEXT_STATUS = { PAID: 'SHIPPED', SHIPPED: 'DELIVERED' }
const NEXT_LABEL = { PAID: '🚚 Mark shipped', SHIPPED: '🎉 Mark delivered' }

export default function ShopOrders() {
  const [orders, setOrders] = useState(null)

  const load = () => {
    api.get('/api/orders/shop')
      .then(({ data }) => setOrders(data))
      .catch(() => setOrders([]))
  }

  useEffect(load, [])

  const advance = async (order) => {
    try {
      await api.put(`/api/orders/${order.id}/status`, { status: NEXT_STATUS[order.status] })
      toast.success(`Order #${order.id} → ${NEXT_STATUS[order.status]}`)
      load()
    } catch (err) {
      toast.error(errMsg(err))
    }
  }

  if (orders === null) return <Spinner />

  return (
    <div>
      <PageHeader title="Shop orders" subtitle="Orders containing items from your shop" />

      {orders.length === 0 ? (
        <EmptyState icon="📭" title="No orders yet" hint="When buyers purchase your products, orders appear here." />
      ) : (
        <motion.div variants={staggerGrid} initial="initial" animate="animate" className="space-y-3">
          {orders.map((o) => {
            const itemsTotal = o.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)
            return (
              <motion.div key={o.id} variants={gridItem} className="glass p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold text-slate-700">Order #{o.id}</div>
                    <div className="text-xs text-slate-400">
                      {new Date(o.createdAt).toLocaleString()} · ship to {o.shippingName}, {o.shippingCity}
                    </div>
                  </div>
                  <StatusBadge status={o.status} />
                  <span className="heading-gradient font-extrabold">{money(itemsTotal)}</span>
                  {NEXT_STATUS[o.status] && (
                    <button onClick={() => advance(o)} className="btn-gradient !px-4 !py-2 text-sm">
                      {NEXT_LABEL[o.status]}
                    </button>
                  )}
                </div>
                <div className="mt-3 space-y-1.5 border-t border-white/60 pt-3">
                  {o.items.map((i, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-slate-600">{i.productName} × {i.quantity}</span>
                      <span className="font-semibold text-slate-600">{money(i.unitPrice * i.quantity)}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      )}
    </div>
  )
}
