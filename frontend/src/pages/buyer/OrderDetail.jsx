import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../../api/client'
import StatusTimeline from '../../components/order/StatusTimeline.jsx'
import { PageHeader, Spinner, EmptyState, StatusBadge, money, fadeUp } from '../../components/ui/Ui.jsx'

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/api/orders/${id}`)
      .then(({ data }) => setOrder(data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spinner />
  if (!order) {
    return (
      <EmptyState
        icon="🫧" title="Order not found"
        action={<Link to="/orders" className="btn-gradient">Back to orders</Link>}
      />
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title={`Order #${order.id}`}
        subtitle={new Date(order.createdAt).toLocaleString()}
        action={<StatusBadge status={order.status} />}
      />

      <div className="space-y-6">
        <motion.div {...fadeUp} className="glass-strong p-6">
          <StatusTimeline status={order.status} />
        </motion.div>

        <motion.div {...fadeUp} className="glass p-6">
          <h2 className="mb-4 font-extrabold text-slate-700">Items</h2>
          <div className="space-y-3">
            {order.items.map((item, i) => (
              <div key={i} className="flex items-center justify-between rounded-xl bg-white/50 px-4 py-3">
                <div>
                  <div className="font-bold text-slate-700">{item.productName}</div>
                  <div className="text-xs text-slate-400">
                    {money(item.unitPrice)} × {item.quantity}
                  </div>
                </div>
                <div className="font-extrabold text-slate-700">
                  {money(item.unitPrice * item.quantity)}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-white/60 pt-4 text-lg font-extrabold">
            <span className="text-slate-600">Total</span>
            <span className="heading-gradient">{money(order.totalAmount)}</span>
          </div>
        </motion.div>

        <motion.div {...fadeUp} className="glass p-6 text-sm text-slate-500">
          <h2 className="mb-2 font-extrabold text-slate-700">Shipping to</h2>
          <div>{order.shippingName}</div>
          <div>{order.shippingAddress}</div>
          <div>{order.shippingCity}, {order.shippingZip}</div>
        </motion.div>
      </div>
    </div>
  )
}
