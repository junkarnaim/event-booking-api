
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('Please complete all required fields.')
      return
    }

    if (form.name.trim().length < 2 || form.name.trim().length > 50) {
      setError('Name must be between 2 and 50 characters.')
      return
    }

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      setLoading(true)

      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      })

      navigate('/')
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Registration failed. Please try again.',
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
        <Link to="/" className="mb-8 inline-flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
            <Sparkles size={21} />
          </span>
          <span className="text-xl font-bold tracking-tight">EventAura</span>
        </Link>

        <div className="mb-7">
          <p className="mb-3 text-sm font-medium text-violet-300">
            GET STARTED
          </p>
          <h1 className="text-3xl font-bold tracking-tight">
            Create your account
          </h1>
          <p className="mt-3 text-sm text-white/50">
            Join EventAura and discover your next experience.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-white/70">
              Full name
            </label>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-4 focus-within:border-violet-400/60">
              <User size={18} className="text-white/40" />
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
                autoComplete="name"
                className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-white/30"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Email address
            </label>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-4 focus-within:border-violet-400/60">
              <Mail size={18} className="text-white/40" />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-white/30"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Password
            </label>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-4 focus-within:border-violet-400/60">
              <Lock size={18} className="text-white/40" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-white/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-white/40 hover:text-white"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Confirm password
            </label>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-4 focus-within:border-violet-400/60">
              <Lock size={18} className="text-white/40" />
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-white/30"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3.5 font-semibold shadow-lg shadow-violet-900/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Create account'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-white/50">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-violet-300 hover:text-violet-200">
            Sign in
          </Link>
        </p>

        <Link to="/" className="mt-5 block text-center text-xs text-white/40 hover:text-white/70">
          ← Back to homepage
        </Link>
      </motion.section>
    </main>
  )
}
