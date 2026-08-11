import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import api from '../../api/client'
import { useCart } from '../../context/CartContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { Spinner, EmptyState, money, PLACEHOLDER_IMG, fadeUp } from '../../components/ui/Ui.jsx'

export default function ProductDetail() {
  const { id } = useParams()
  const { add } = useCart()
  const { user, isBuyer } = useAuth()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)

  useEffect(() => {
    setLoading(true)
    api.get(`/api/products/${id}`)
      .then(({ data }) => setProduct(data))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spinner />
  if (!product) {
    return (
      <EmptyState
        icon="🫧"
        title="Product not found"
        hint="It may have been removed by the shop."
        action={<Link to="/products" className="btn-gradient">Back to browsing</Link>}
      />
    )
  }

  const canBuy = (!user || isBuyer) && product.stock > 0

  return (
    <motion.div {...fadeUp} className="glass overflow-hidden !p-0">
      <div className="grid md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden md:aspect-auto">
          <img
            src={product.imageUrl || PLACEHOLDER_IMG}
            alt={product.name}
            onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMG }}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col gap-4 p-8">
          <div className="flex items-center gap-2 text-sm">
            <span className="rounded-full bg-violet-100/80 px-3 py-1 font-bold text-violet-500">
              {product.categoryName}
            </span>
            <span className="text-slate-400">from</span>
            <span className="font-bold text-slate-600">{product.shopName}</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">{product.name}</h1>
          <div className="heading-gradient text-4xl font-extrabold">{money(product.price)}</div>

          <p className="leading-relaxed text-slate-500">{product.description}</p>

          <div className="mt-auto space-y-4 pt-4">
            <div className="text-sm font-semibold">
              {product.stock > 0 ? (
                <span className="text-emerald-500">✔ {product.stock} in stock</span>
              ) : (
                <span className="text-rose-500">Sold out — check back soon</span>
              )}
            </div>

            {canBuy && (
              <div className="flex flex-wrap items-center gap-3">
                <div className="glass flex items-center !rounded-xl">
                  <button
                    className="px-4 py-2 text-lg font-bold text-violet-500 disabled:opacity-30"
                    disabled={qty <= 1}
                    onClick={() => setQty((q) => q - 1)}
                  >
                    −
                  </button>
                  <span className="min-w-8 text-center font-bold text-slate-700">{qty}</span>
                  <button
                    className="px-4 py-2 text-lg font-bold text-violet-500 disabled:opacity-30"
                    disabled={qty >= product.stock}
                    onClick={() => setQty((q) => q + 1)}
                  >
                    +
                  </button>
                </div>
                <button
                  className="btn-gradient flex-1 sm:flex-none"
                  onClick={() => {
                    add(product, qty)
                    toast.success(`${qty} × ${product.name} added to bag`)
                  }}
                >
                  🛍️ Add to bag
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
