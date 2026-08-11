import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext.jsx'
import { errMsg } from '../../api/client'
import { fadeUp } from '../../components/ui/Ui.jsx'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'BUYER' })
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const data = await register(form)
      if (data.pendingApproval) {
        navigate('/pending-approval')
      } else {
        toast.success('Account created — sign in to start shopping!')
        navigate('/login')
      }
    } catch (err) {
      toast.error(errMsg(err, 'Could not register'))
    } finally {
      setBusy(false)
    }
  }

  const RoleCard = ({ role, icon, title, hint }) => (
    <button
      type="button"
      onClick={() => setForm({ ...form, role })}
      className={`flex-1 rounded-2xl border-2 p-4 text-left transition ${
        form.role === role
          ? 'border-violet-300 bg-white/80 shadow-glass'
          : 'border-transparent bg-white/40 hover:bg-white/60'
      }`}
    >
      <div className="text-2xl">{icon}</div>
      <div className="mt-1 font-bold text-slate-700">{title}</div>
      <div className="text-xs text-slate-400">{hint}</div>
    </button>
  )

  return (
    <div className="mx-auto max-w-md pt-8">
      <motion.div {...fadeUp} className="glass-strong p-8">
        <h1 className="heading-gradient text-center text-3xl font-extrabold">Join Lumina</h1>
        <p className="mt-1 text-center text-sm text-slate-500">Shop the collection — or open your own shop</p>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <div className="flex gap-3">
            <RoleCard role="BUYER" icon="🛍️" title="I want to shop" hint="Browse & buy instantly" />
            <RoleCard role="SHOP_OWNER" icon="🏪" title="I want to sell" hint="Needs admin approval" />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Full name
            </label>
            <input
              className="input-glass" required maxLength={100}
              placeholder="Ada Lovelace"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Email
            </label>
            <input
              className="input-glass" type="email" required autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Password
            </label>
            <input
              className="input-glass" type="password" required minLength={6} autoComplete="new-password"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <button className="btn-gradient w-full" disabled={busy}>
            {busy ? 'Creating account…' : form.role === 'BUYER' ? 'Start shopping' : 'Apply to sell'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-violet-500 hover:text-violet-600">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
