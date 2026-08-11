import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { fadeUp } from '../../components/ui/Ui.jsx'

export default function PendingApproval() {
  return (
    <div className="mx-auto max-w-md pt-16">
      <motion.div {...fadeUp} className="glass-strong p-10 text-center">
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
          className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-violet-200 to-sky-200 text-4xl"
        >
          ⏳
        </motion.div>
        <h1 className="text-2xl font-extrabold text-slate-800">Almost there!</h1>
        <p className="mt-3 leading-relaxed text-slate-500">
          Your shop owner application is with our admins. Once approved, you can
          sign in, create your shop and start selling.
        </p>
        <Link to="/login" className="btn-gradient mt-8 inline-flex">Back to sign in</Link>
      </motion.div>
    </div>
  )
}
