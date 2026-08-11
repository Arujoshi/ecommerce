import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import api, { errMsg } from '../../api/client'
import { PageHeader, Spinner, PLACEHOLDER_IMG, fadeUp } from '../../components/ui/Ui.jsx'

export default function ProductForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({
    name: '', description: '', price: '', stock: '', categoryId: '', imageUrl: '',
  })
  const [loading, setLoading] = useState(isEdit)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.get('/api/categories').then(({ data }) => setCategories(data)).catch(() => {})
    if (isEdit) {
      api.get('/api/shops/my/products')
        .then(({ data }) => {
          const p = data.find((x) => String(x.id) === id)
          if (p) {
            setForm({
              name: p.name, description: p.description || '', price: p.price,
              stock: p.stock, categoryId: p.categoryId, imageUrl: p.imageUrl || '',
            })
          }
        })
        .finally(() => setLoading(false))
    }
  }, [id])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      categoryId: Number(form.categoryId),
    }
    try {
      if (isEdit) {
        await api.put(`/api/products/${id}`, payload)
        toast.success('Product updated')
      } else {
        await api.post('/api/products', payload)
        toast.success('Product added to your shop ✨')
      }
      navigate('/shop/products')
    } catch (err) {
      toast.error(errMsg(err, 'Could not save product'))
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <Spinner />

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={isEdit ? 'Edit product' : 'New product'} />

      <motion.form {...fadeUp} onSubmit={submit} className="glass-strong grid gap-6 p-8 md:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Name
            </label>
            <input className="input-glass" required maxLength={150}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Description
            </label>
            <textarea className="input-glass min-h-28" maxLength={5000}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
                Price ($)
              </label>
              <input className="input-glass" type="number" min="0.01" step="0.01" required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
                Stock
              </label>
              <input className="input-glass" type="number" min="0" required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Category
            </label>
            <select className="input-glass" required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              <option value="" disabled>Choose a category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Image URL
            </label>
            <input className="input-glass" type="url" maxLength={500}
              placeholder="https://images.unsplash.com/…"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
            <p className="mt-1 text-xs text-slate-400">
              Paste any image link — Unsplash works great. Leave empty for a pastel placeholder.
            </p>
          </div>
          <div className="glass overflow-hidden !p-0">
            <img
              src={form.imageUrl || PLACEHOLDER_IMG}
              alt="Preview"
              onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMG }}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <button className="btn-gradient w-full" disabled={busy}>
            {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Add product'}
          </button>
        </div>
      </motion.form>
    </div>
  )
}
