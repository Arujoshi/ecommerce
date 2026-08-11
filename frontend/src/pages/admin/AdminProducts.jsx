import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import api, { errMsg } from '../../api/client'
import { PageHeader, Spinner, EmptyState, money, PLACEHOLDER_IMG } from '../../components/ui/Ui.jsx'

export default function AdminProducts() {
  const [products, setProducts] = useState(null)

  const load = () => {
    api.get('/api/admin/products')
      .then(({ data }) => setProducts(data))
      .catch(() => setProducts([]))
  }

  useEffect(load, [])

  const remove = async (p) => {
    try {
      await api.delete(`/api/products/${p.id}`)
      toast.success(`"${p.name}" hidden from the store`)
      load()
    } catch (err) {
      toast.error(errMsg(err))
    }
  }

  if (products === null) return <Spinner />

  return (
    <div>
      <PageHeader title="All products" subtitle="Across every shop, including hidden ones" />

      {products.length === 0 ? (
        <EmptyState icon="🎁" title="No products yet" />
      ) : (
        <div className="glass overflow-x-auto !p-0">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/60 text-xs uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Shop</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Stock</th>
                <th className="px-5 py-3.5">Visible</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-white/40 transition hover:bg-white/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.imageUrl || PLACEHOLDER_IMG} alt=""
                        onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMG }}
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                      <span className="font-bold text-slate-700">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-500">{p.shopName}</td>
                  <td className="px-5 py-3 text-slate-500">{p.categoryName}</td>
                  <td className="px-5 py-3 font-semibold text-slate-600">{money(p.price)}</td>
                  <td className="px-5 py-3 text-slate-500">{p.stock}</td>
                  <td className="px-5 py-3">{p.active ? '✅' : '🌙'}</td>
                  <td className="px-5 py-3 text-right">
                    {p.active && (
                      <button
                        onClick={() => remove(p)}
                        className="rounded-xl bg-rose-50/80 px-3 py-1.5 text-xs font-bold text-rose-500 transition hover:bg-rose-100"
                      >
                        Hide
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
