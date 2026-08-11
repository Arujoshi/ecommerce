import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import api, { errMsg } from '../../api/client'
import { useCart } from '../../context/CartContext.jsx'
import { PageHeader, EmptyState, money, fadeUp } from '../../components/ui/Ui.jsx'

const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
const stripePromise = stripeKey && !stripeKey.includes('REPLACE_ME') ? loadStripe(stripeKey) : null

function StripePaymentForm({ orderId, onPaid }) {
  const stripe = useStripe()
  const elements = useElements()
  const [busy, setBusy] = useState(false)

  const pay = async (e) => {
    e.preventDefault()
    if (!stripe || !elements) return
    setBusy(true)
    try {
      const { error } = await stripe.confirmPayment({ elements, redirect: 'if_required' })
      if (error) {
        toast.error(error.message || 'Payment failed')
        return
      }
      await onPaid()
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={pay} className="space-y-4">
      <PaymentElement />
      <button className="btn-gradient w-full" disabled={busy || !stripe}>
        {busy ? 'Processing…' : 'Pay now'}
      </button>
      <p className="text-center text-xs text-slate-400">
        Test card: 4242 4242 4242 4242 · any future expiry · any CVC
      </p>
    </form>
  )
}

function MockPaymentForm({ onPaid }) {
  const [busy, setBusy] = useState(false)
  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-amber-50/80 p-4 text-sm text-amber-600">
        <b>Demo payment mode.</b> No real gateway is called — clicking below simulates a
        successful payment. Configure Stripe keys to use real test payments.
      </div>
      <button
        className="btn-gradient w-full"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          try { await onPaid() } finally { setBusy(false) }
        }}
      >
        {busy ? 'Processing…' : 'Simulate payment ✨'}
      </button>
    </div>
  )
}

export default function Checkout() {
  const { items, total, clear } = useCart()
  const navigate = useNavigate()
  const [shipping, setShipping] = useState({ name: '', address: '', city: '', zip: '' })
  const [order, setOrder] = useState(null) // { orderId, clientSecret, paymentMode }
  const [busy, setBusy] = useState(false)

  const appearance = useMemo(
    () => ({
      theme: 'stripe',
      variables: {
        colorPrimary: '#8b5cf6',
        borderRadius: '12px',
        fontFamily: 'Inter, sans-serif',
      },
    }),
    [],
  )

  if (items.length === 0 && !order) {
    return (
      <EmptyState
        icon="🛍️"
        title="Nothing to check out"
        hint="Add something to your bag first."
      />
    )
  }

  const placeOrder = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const { data } = await api.post('/api/orders/checkout', {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        shipping,
      })
      setOrder(data)
      if (data.paymentMode === 'stripe' && !stripePromise) {
        toast.error('Stripe publishable key is missing — set VITE_STRIPE_PUBLISHABLE_KEY')
      }
    } catch (err) {
      toast.error(errMsg(err, 'Could not start checkout'))
    } finally {
      setBusy(false)
    }
  }

  const confirmOnServer = async () => {
    try {
      await api.post(`/api/orders/${order.orderId}/confirm-payment`)
      clear()
      toast.success('Payment confirmed — thank you! 🎉')
      navigate(`/orders/${order.orderId}`)
    } catch (err) {
      toast.error(errMsg(err, 'Payment could not be verified'))
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Checkout" subtitle="Almost yours — just a few details" />

      {!order ? (
        <motion.form {...fadeUp} onSubmit={placeOrder} className="glass-strong space-y-4 p-8">
          <h2 className="text-lg font-extrabold text-slate-700">Shipping details</h2>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Full name
            </label>
            <input className="input-glass" required maxLength={100}
              value={shipping.name}
              onChange={(e) => setShipping({ ...shipping, name: e.target.value })} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Address
            </label>
            <input className="input-glass" required maxLength={255}
              value={shipping.address}
              onChange={(e) => setShipping({ ...shipping, address: e.target.value })} />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
                City
              </label>
              <input className="input-glass" required maxLength={100}
                value={shipping.city}
                onChange={(e) => setShipping({ ...shipping, city: e.target.value })} />
            </div>
            <div className="w-32">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
                ZIP
              </label>
              <input className="input-glass" required maxLength={20}
                value={shipping.zip}
                onChange={(e) => setShipping({ ...shipping, zip: e.target.value })} />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-white/60 pt-4">
            <span className="text-slate-500">Total to pay</span>
            <span className="heading-gradient text-2xl font-extrabold">{money(total)}</span>
          </div>
          <button className="btn-gradient w-full" disabled={busy}>
            {busy ? 'Preparing payment…' : 'Continue to payment →'}
          </button>
        </motion.form>
      ) : (
        <motion.div {...fadeUp} className="glass-strong space-y-4 p-8">
          <h2 className="text-lg font-extrabold text-slate-700">
            Payment — {money(order.totalAmount)}
          </h2>
          {order.paymentMode === 'mock' ? (
            <MockPaymentForm onPaid={confirmOnServer} />
          ) : stripePromise ? (
            <Elements
              stripe={stripePromise}
              options={{ clientSecret: order.clientSecret, appearance }}
            >
              <StripePaymentForm orderId={order.orderId} onPaid={confirmOnServer} />
            </Elements>
          ) : (
            <div className="rounded-xl bg-rose-50/80 p-4 text-sm text-rose-500">
              Stripe publishable key missing. Add VITE_STRIPE_PUBLISHABLE_KEY to frontend/.env
              and restart the dev server, or set PAYMENTS_MODE=mock on the order service.
            </div>
          )}
        </motion.div>
      )}
    </div>
  )
}
