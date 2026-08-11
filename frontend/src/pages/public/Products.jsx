import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../../api/client'
import ProductCard from '../../components/product/ProductCard.jsx'
import { Spinner, EmptyState, PageHeader, staggerGrid } from '../../components/ui/Ui.jsx'

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [page, setPage] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  const params = {
    search: searchParams.get('search') || '',
    categoryId: searchParams.get('categoryId') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page') || 0),
  }

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value === '' || value === null) next.delete(key)
    else next.set(key, value)
    if (key !== 'page') next.delete('page')
    setSearchParams(next)
  }

  useEffect(() => {
    api.get('/api/categories').then(({ data }) => setCategories(data)).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    api.get('/api/products', {
      params: {
        search: params.search || undefined,
        categoryId: params.categoryId || undefined,
        minPrice: params.minPrice || undefined,
        maxPrice: params.maxPrice || undefined,
        sort: params.sort,
        page: params.page,
        size: 12,
      },
    })
      .then(({ data }) => setPage(data))
      .catch(() => setPage(null))
      .finally(() => setLoading(false))
  }, [searchParams])

  return (
    <div>
      <PageHeader title="The Collection" subtitle="Browse every shop in one soft place" />

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Filters */}
        <aside className="glass h-fit w-full shrink-0 space-y-5 p-5 lg:w-64">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Search
            </label>
            <input
              className="input-glass"
              placeholder="Search products…"
              defaultValue={params.search}
              onKeyDown={(e) => e.key === 'Enter' && setParam('search', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Category
            </label>
            <select
              className="input-glass"
              value={params.categoryId}
              onChange={(e) => setParam('categoryId', e.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Price
            </label>
            <div className="flex items-center gap-2">
              <input
                className="input-glass"
                type="number" min="0" placeholder="Min"
                defaultValue={params.minPrice}
                onBlur={(e) => setParam('minPrice', e.target.value)}
              />
              <span className="text-slate-400">–</span>
              <input
                className="input-glass"
                type="number" min="0" placeholder="Max"
                defaultValue={params.maxPrice}
                onBlur={(e) => setParam('maxPrice', e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Sort by
            </label>
            <select
              className="input-glass"
              value={params.sort}
              onChange={(e) => setParam('sort', e.target.value)}
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
        </aside>

        {/* Grid */}
        <div className="flex-1">
          {loading ? (
            <Spinner />
          ) : !page || page.content.length === 0 ? (
            <EmptyState
              title="Nothing here yet"
              hint="Try a different search or category — new pieces arrive all the time."
            />
          ) : (
            <>
              <motion.div
                key={searchParams.toString()}
                variants={staggerGrid}
                initial="initial"
                animate="animate"
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
              >
                {page.content.map((p) => <ProductCard key={p.id} product={p} />)}
              </motion.div>

              {page.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    className="btn-ghost !px-4 !py-2 text-sm"
                    disabled={page.first}
                    onClick={() => setParam('page', params.page - 1)}
                  >
                    ← Prev
                  </button>
                  <span className="glass px-4 py-2 text-sm font-bold text-slate-600">
                    {page.number + 1} / {page.totalPages}
                  </span>
                  <button
                    className="btn-ghost !px-4 !py-2 text-sm"
                    disabled={page.last}
                    onClick={() => setParam('page', params.page + 1)}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
