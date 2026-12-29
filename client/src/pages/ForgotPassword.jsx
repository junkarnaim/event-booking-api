
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, ArrowRight, Sparkles, ArrowLeft } from 'lucide-react'
import api from '../services/api'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    try {
      setLoading(true)

      const response = await api.post('/auth/forgot-password', {
        email: email.trim(),
      })

      setSuccess(response.data.message)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to process your request. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080817] px-4 py-12 text-white">
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-cyan-500/20 blur-[120px]" />

      <motion.section
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md rounded-3xl border border-white/15 bg-white/[0.07] p-8 shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-10"
      >
        <Link to="/" className="mb-10 inline-flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
            <Sparkles size={21} />
          </span>
          <span className="text-xl font-bold tracking-tight">EventAura</span>
        </Link>

        <div className="mb-8">
          <p className="mb-3 text-sm font-medium text-violet-300">
            ACCOUNT RECOVERY
          </p>

          <h1 className="text-3xl font-bold tracking-tight">
            Forgot your password?
          </h1>

          <p className="mt-3 text-sm leading-6 text-white/50">
            Enter your registered email address. If an account exists,
            we'll send you a link to reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-white/70">
              Email address
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-4 transition focus-within:border-violet-400/60">
              <Mail size={18} className="text-white/40" />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-white/30"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
              {error}
            </p>
          )}

          {success && (
            <p role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm leading-6 text-emerald-300">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3.5 font-semibold shadow-lg shadow-violet-900/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Sending...' : 'Send reset link'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <Link
          to="/login"
          className="mt-8 flex items-center justify-center gap-2 text-sm text-violet-300 transition hover:text-violet-200"
        >
          <ArrowLeft size={16} />
          Back to login
        </Link>
      </motion.section>
    </main>
  )
}

