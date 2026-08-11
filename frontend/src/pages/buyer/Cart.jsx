import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useCart } from '../../context/CartContext.jsx'
import { PageHeader, EmptyState, money, PLACEHOLDER_IMG } from '../../components/ui/Ui.jsx'

export default function Cart() {
  const { items, total, setQty, remove } = useCart()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <EmptyState
        icon="🛍️"
        title="Your bag is empty"
        hint="Fill it with something lovely from the collection."
        action={<Link to="/products" className="btn-gradient">Browse products</Link>}
      />
    )
  }

  return (
    <div>
      <PageHeader title="Your bag" subtitle={`${items.length} item${items.length > 1 ? 's' : ''} waiting for you`} />

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1 space-y-3">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item.productId}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -40 }}
                className="glass flex items-center gap-4 p-4"
              >
                <img
                  src={item.imageUrl || PLACEHOLDER_IMG}
                  alt={item.name}
                  onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMG }}
                  className="h-20 w-20 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold text-slate-700">{item.name}</div>
                  <div className="text-xs text-slate-400">{item.shopName}</div>
                  <div className="heading-gradient mt-1 font-extrabold">{money(item.price)}</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="glass flex items-center !rounded-xl">
                    <button
                      className="px-3 py-1.5 font-bold text-violet-500 disabled:opacity-30"
                      disabled={item.quantity <= 1}
                      onClick={() => setQty(item.productId, item.quantity - 1)}
                    >
                      −
                    </button>
                    <span className="min-w-7 text-center text-sm font-bold text-slate-700">
                      {item.quantity}
                    </span>
                    <button
                      className="px-3 py-1.5 font-bold text-violet-500 disabled:opacity-30"
                      disabled={item.quantity >= item.stock}
                      onClick={() => setQty(item.productId, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => remove(item.productId)}
                    className="grid h-9 w-9 place-items-center rounded-xl bg-rose-50/80 text-rose-400 transition hover:bg-rose-100"
                    title="Remove"
                  >
                    ✕
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <aside className="glass-strong h-fit w-full space-y-4 p-6 lg:w-80">
          <h2 className="text-lg font-extrabold text-slate-700">Summary</h2>
          <div className="space-y-2 text-sm text-slate-500">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold text-slate-700">{money(total)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="font-bold text-emerald-500">Free ✨</span>
            </div>
          </div>
          <div className="border-t border-white/60 pt-3">
            <div className="flex justify-between text-lg font-extrabold text-slate-800">
              <span>Total</span>
              <span className="heading-gradient">{money(total)}</span>
            </div>
          </div>
          <button className="btn-gradient w-full" onClick={() => navigate('/checkout')}>
            Checkout →
          </button>
        </aside>
      </div>
    </div>
  )
}
