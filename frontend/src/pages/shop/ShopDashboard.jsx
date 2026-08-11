import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import api, { errMsg } from '../../api/client'
import { PageHeader, Spinner, StatTile, money, fadeUp } from '../../components/ui/Ui.jsx'

function CreateShopForm({ onCreated }) {
  const [form, setForm] = useState({ name: '', description: '' })
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const { data } = await api.post('/api/shops', form)
      toast.success('Your shop is live! 🎉')
      onCreated(data)
    } catch (err) {
      toast.error(errMsg(err, 'Could not create shop'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md pt-8">
      <motion.form {...fadeUp} onSubmit={submit} className="glass-strong space-y-4 p-8">
        <div className="text-center">
          <div className="text-4xl">🏪</div>
          <h1 className="heading-gradient mt-2 text-2xl font-extrabold">Open your shop</h1>
          <p className="mt-1 text-sm text-slate-500">Give it a name — you can add products right after.</p>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
            Shop name
          </label>
          <input className="input-glass" required maxLength={100}
            placeholder="Aurora Boutique"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
            Description
          </label>
          <textarea className="input-glass min-h-24" maxLength={2000}
            placeholder="What makes your shop special?"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <button className="btn-gradient w-full" disabled={busy}>
          {busy ? 'Creating…' : 'Create shop'}
        </button>
      </motion.form>
    </div>
  )
}

export default function ShopDashboard() {
  const [shop, setShop] = useState(undefined) // undefined = loading, null = none
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])

  const load = () => {
    api.get('/api/shops/my')
      .then(({ data }) => {
        setShop(data)
        api.get('/api/shops/my/products').then(({ data }) => setProducts(data)).catch(() => {})
        api.get('/api/orders/shop').then(({ data }) => setOrders(data)).catch(() => {})
      })
      .catch(() => setShop(null))
  }

  useEffect(load, [])

  if (shop === undefined) return <Spinner />
  if (shop === null) return <CreateShopForm onCreated={() => load()} />

  const revenue = orders
    .filter((o) => o.status !== 'PENDING' && o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0), 0)
  const toShip = orders.filter((o) => o.status === 'PAID').length

  return (
    <div>
      <PageHeader
        title={shop.name}
        subtitle={shop.description || 'Your shop dashboard'}
        action={
          shop.status === 'SUSPENDED' ? (
            <span className="rounded-full bg-rose-100/80 px-3 py-1.5 text-sm font-bold text-rose-500">
              Suspended by admin
            </span>
          ) : (
            <Link to="/shop/products/new" className="btn-gradient">+ Add product</Link>
          )
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Products" value={products.length} icon="🎁" />
        <StatTile label="Orders" value={orders.length} icon="📦" tint="from-sky-200/60 to-mint-100/60" />
        <StatTile label="To ship" value={toShip} icon="🚚" tint="from-amber-100/60 to-peach-100/60" />
        <StatTile label="Revenue" value={money(revenue)} icon="💰" tint="from-emerald-100/60 to-sky-100/60" />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link to="/shop/products" className="glass p-6 transition hover:-translate-y-1 hover:shadow-glass-lg">
          <div className="text-3xl">🗂️</div>
          <h3 className="mt-2 font-extrabold text-slate-700">Manage products</h3>
          <p className="text-sm text-slate-400">Add, edit and restock your catalogue.</p>
        </Link>
        <Link to="/shop/orders" className="glass p-6 transition hover:-translate-y-1 hover:shadow-glass-lg">
          <div className="text-3xl">🚚</div>
          <h3 className="mt-2 font-extrabold text-slate-700">Fulfil orders</h3>
          <p className="text-sm text-slate-400">Mark paid orders as shipped and delivered.</p>
        </Link>
      </div>
    </div>
  )
}
