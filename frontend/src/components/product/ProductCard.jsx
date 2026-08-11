import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useCart } from '../../context/CartContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { gridItem, money, PLACEHOLDER_IMG } from '../ui/Ui.jsx'

export default function ProductCard({ product }) {
  const { add } = useCart()
  const { user, isBuyer } = useAuth()
  const canBuy = !user || isBuyer

  return (
    <motion.div variants={gridItem} whileHover={{ y: -6 }} className="group">
      <Link to={`/products/${product.id}`} className="block">
        <div className="glass overflow-hidden !p-0 transition-shadow group-hover:shadow-glass-lg">
          <div className="relative aspect-[4/3] overflow-hidden">
            <img
              src={product.imageUrl || PLACEHOLDER_IMG}
              alt={product.name}
              loading="lazy"
              onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMG }}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute left-3 top-3 rounded-full bg-white/80 px-2.5 py-1 text-xs font-bold text-violet-500 backdrop-blur">
              {product.categoryName}
            </span>
            {product.stock === 0 && (
              <span className="absolute right-3 top-3 rounded-full bg-rose-100/90 px-2.5 py-1 text-xs font-bold text-rose-500 backdrop-blur">
                Sold out
              </span>
            )}
          </div>
          <div className="p-4">
            <div className="mb-1 text-xs font-semibold text-slate-400">{product.shopName}</div>
            <h3 className="line-clamp-1 font-bold text-slate-800">{product.name}</h3>
            <div className="mt-2 flex items-center justify-between">
              <span className="heading-gradient text-lg font-extrabold">{money(product.price)}</span>
              {canBuy && product.stock > 0 && (
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    add(product, 1)
                    toast.success(`${product.name} added to bag`)
                  }}
                  className="rounded-xl bg-gradient-to-r from-violet-400 to-sky-400 px-3 py-1.5 text-xs font-bold text-white opacity-90 shadow transition hover:opacity-100 hover:shadow-md"
                >
                  Add to bag
                </button>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
