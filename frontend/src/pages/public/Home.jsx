import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../../api/client'
import ProductCard from '../../components/product/ProductCard.jsx'
import { Spinner, staggerGrid, fadeUp } from '../../components/ui/Ui.jsx'

const CATEGORY_ICONS = {
  Electronics: '🎧', Fashion: '👗', 'Home & Living': '🛋️', Beauty: '🌸',
  Sports: '🧘', Books: '📚', Toys: '🧸', Groceries: '🍑',
}

export default function Home() {
  const [featured, setFeatured] = useState(null)
  const [categories, setCategories] = useState([])

  useEffect(() => {
    api.get('/api/products', { params: { size: 8 } })
      .then(({ data }) => setFeatured(data.content))
      .catch(() => setFeatured([]))
    api.get('/api/categories')
      .then(({ data }) => setCategories(data))
      .catch(() => {})
  }, [])

  return (
    <div className="space-y-12">
      {/* Hero */}
      <motion.section {...fadeUp} className="glass relative overflow-hidden px-8 py-16 text-center sm:py-24">
        <div className="absolute -left-16 -top-16 h-64 w-64 rounded-full bg-violet-200/50 blur-3xl" />
        <div className="absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-sky-200/50 blur-3xl" />
        <div className="relative">
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
            className="mb-4 inline-block rounded-full bg-white/70 px-4 py-1.5 text-sm font-semibold text-violet-500 shadow-sm"
          >
            ✨ A marketplace in soft focus
          </motion.span>
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-slate-800 sm:text-6xl">
            Soft finds,&nbsp;
            <span className="heading-gradient">bright days</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-500">
            Discover hand-picked pieces from independent shops — dressed in
            pastel light and delivered with care.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/products" className="btn-gradient text-base">Browse the collection</Link>
            <Link to="/register" className="btn-ghost text-base">Open your own shop</Link>
          </div>
        </div>
      </motion.section>

      {/* Categories */}
      {categories.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-extrabold text-slate-700">Shop by mood</h2>
          <div className="flex flex-wrap gap-3">
            {categories.map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={`/products?categoryId=${c.id}`}
                  className="glass flex items-center gap-2 !rounded-full px-4 py-2 text-sm font-semibold text-slate-600 transition hover:-translate-y-0.5 hover:shadow-glass-lg"
                >
                  <span>{CATEGORY_ICONS[c.name] || '✦'}</span>
                  {c.name}
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Featured products */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-xl font-extrabold text-slate-700">Fresh on the shelves</h2>
          <Link to="/products" className="text-sm font-bold text-violet-500 hover:text-violet-600">
            View all →
          </Link>
        </div>
        {featured === null ? (
          <Spinner />
        ) : (
          <motion.div
            variants={staggerGrid}
            initial="initial"
            animate="animate"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </motion.div>
        )}
      </section>
    </div>
  )
}
