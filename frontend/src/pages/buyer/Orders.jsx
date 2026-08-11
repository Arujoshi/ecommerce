import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../../api/client'
import { PageHeader, Spinner, EmptyState, StatusBadge, money, staggerGrid, gridItem } from '../../components/ui/Ui.jsx'

export default function Orders() {
  const [orders, setOrders] = useState(null)

  useEffect(() => {
    api.get('/api/orders/my')
      .then(({ data }) => setOrders(data))
      .catch(() => setOrders([]))
  }, [])

  if (orders === null) return <Spinner />

  return (
    <div>
      <PageHeader title="My orders" subtitle="Every parcel, from placed to delivered" />
      {orders.length === 0 ? (
        <EmptyState
          icon="📦"
          title="No orders yet"
          hint="When you place an order it will show up here."
          action={<Link to="/products" className="btn-gradient">Start shopping</Link>}
        />
      ) : (
        <motion.div variants={staggerGrid} initial="initial" animate="animate" className="space-y-3">
          {orders.map((o) => (
            <motion.div key={o.id} variants={gridItem}>
              <Link
                to={`/orders/${o.id}`}
                className="glass flex flex-wrap items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-glass-lg"
              >
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-violet-100 to-sky-100 text-xl">
                  📦
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-slate-700">Order #{o.id}</div>
                  <div className="text-xs text-slate-400">
                    {new Date(o.createdAt).toLocaleString()} · {o.items.length} item{o.items.length > 1 ? 's' : ''}
                  </div>
                </div>
                <StatusBadge status={o.status} />
                <span className="heading-gradient text-lg font-extrabold">{money(o.totalAmount)}</span>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  )
}
