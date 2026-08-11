import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth, homeFor } from '../../context/AuthContext.jsx'
import { errMsg } from '../../api/client'
import { fadeUp } from '../../components/ui/Ui.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const user = await login(form.email, form.password)
      toast.success(`Welcome back, ${user.fullName.split(' ')[0]}!`)
      navigate(location.state?.from || homeFor(user), { replace: true })
    } catch (err) {
      if (err?.response?.data?.code === 'PENDING_APPROVAL') {
        navigate('/pending-approval')
      } else {
        toast.error(errMsg(err, 'Could not sign in'))
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md pt-8">
      <motion.div {...fadeUp} className="glass-strong p-8">
        <h1 className="heading-gradient text-center text-3xl font-extrabold">Welcome back</h1>
        <p className="mt-1 text-center text-sm text-slate-500">
          Sign in to keep shopping in soft focus
        </p>

        <form onSubmit={submit} className="mt-8 space-y-4">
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
              className="input-glass" type="password" required autoComplete="current-password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <button className="btn-gradient w-full" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          New here?{' '}
          <Link to="/register" className="font-bold text-violet-500 hover:text-violet-600">
            Create an account
          </Link>
        </p>

        <div className="mt-6 rounded-xl bg-white/50 p-4 text-xs leading-relaxed text-slate-500">
          <div className="mb-1 font-bold text-slate-600">Demo accounts</div>
          <div>Admin — admin@marketplace.com / Admin@123</div>
          <div>Shop owner — owner@aurora.com / Owner@123</div>
          <div>Buyer — buyer@demo.com / Buyer@123</div>
        </div>
      </motion.div>
    </div>
  )
}
