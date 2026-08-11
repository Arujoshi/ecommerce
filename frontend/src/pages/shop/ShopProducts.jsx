import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import api, { errMsg } from '../../api/client'
import { PageHeader, Spinner, EmptyState, money, PLACEHOLDER_IMG, staggerGrid, gridItem } from '../../components/ui/Ui.jsx'

export default function ShopProducts() {
  const [products, setProducts] = useState(null)

  const load = () => {
    api.get('/api/shops/my/products')
      .then(({ data }) => setProducts(data))
      .catch(() => setProducts([]))
  }

  useEffect(load, [])

  const toggleActive = async (p) => {
    try {
      if (p.active) {
        await api.delete(`/api/products/${p.id}`)
        toast('Product hidden from the store', { icon: '🌙' })
      } else {
        await api.put(`/api/products/${p.id}/restore`)
        toast.success('Product is live again')
      }
      load()
    } catch (err) {
      toast.error(errMsg(err))
    }
  }

  if (products === null) return <Spinner />

  return (
    <div>
      <PageHeader
        title="My products"
        subtitle="Everything on your shelves"
        action={<Link to="/shop/products/new" className="btn-gradient">+ Add product</Link>}
      />

      {products.length === 0 ? (
        <EmptyState
          icon="🎁"
          title="No products yet"
          hint="Add your first product and it will appear in the public store."
          action={<Link to="/shop/products/new" className="btn-gradient">Add a product</Link>}
        />
      ) : (
        <motion.div
          variants={staggerGrid} initial="initial" animate="animate"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {products.map((p) => (
            <motion.div key={p.id} variants={gridItem} className={`glass overflow-hidden !p-0 ${!p.active ? 'opacity-60' : ''}`}>
              <div className="relative aspect-[4/3]">
                <img
                  src={p.imageUrl || PLACEHOLDER_IMG} alt={p.name}
                  onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMG }}
                  className="h-full w-full object-cover"
                />
                {!p.active && (
                  <span className="absolute left-3 top-3 rounded-full bg-slate-700/70 px-2.5 py-1 text-xs font-bold text-white backdrop-blur">
                    Hidden
                  </span>
                )}
                <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold backdrop-blur ${
                  p.stock === 0 ? 'bg-rose-100/90 text-rose-500' : 'bg-white/80 text-slate-600'
                }`}>
                  {p.stock === 0 ? 'Out of stock' : `${p.stock} in stock`}
                </span>
              </div>
              <div className="p-4">
                <div className="text-xs font-semibold text-slate-400">{p.categoryName}</div>
                <h3 className="line-clamp-1 font-bold text-slate-800">{p.name}</h3>
                <div className="heading-gradient mt-1 font-extrabold">{money(p.price)}</div>
                <div className="mt-3 flex gap-2">
                  <Link to={`/shop/products/${p.id}/edit`} className="btn-ghost flex-1 !px-3 !py-1.5 text-xs">
                    ✏️ Edit
                  </Link>
                  <button onClick={() => toggleActive(p)} className="btn-ghost flex-1 !px-3 !py-1.5 text-xs">
                    {p.active ? '🌙 Hide' : '☀️ Publish'}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  )
}
