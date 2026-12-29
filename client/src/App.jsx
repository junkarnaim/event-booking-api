
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link, Routes, Route, Navigate } from 'react-router-dom'
import {
  Search,
  MapPin,
  CalendarDays,
  ArrowRight,
  Sparkles,
  Ticket,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react'

import api from './services/api'
import { useAuth } from './context/authContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import OrganizerDashboard from './pages/OrganizerDashboard'
import EventDetails from './pages/EventDetails'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

// Homepage component
function HomePage() {
  const { user, isAuthenticated, logout } = useAuth()

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('eventaura-theme') !== 'light'
  })

  // Fetch events from backend
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get('/events')
        setEvents(response.data.events || [])
      } catch (err) {
        console.error('Failed to fetch events:', err)
        setError('Unable to load events. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  // Save theme preference
  useEffect(() => {
    localStorage.setItem('eventaura-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  // Filter events
  const filteredEvents = events.filter((event) =>
    `${event.title || ''} ${event.location || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  // Format event date
  const formatDate = (date) => {
    if (!date) return 'Date not available'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  // Theme styles
  const theme = isDark
    ? {
        page: 'bg-[#080817] text-white',
        nav: 'border-white/10',
        glass: 'border-white/10 bg-white/[0.06]',
        muted: 'text-white/50',
        subtle: 'text-white/35',
        input: 'text-white placeholder:text-white/35',
        card: 'border-white/10 bg-white/[0.055]',
        footer: 'border-white/10',
        mobile: 'border-white/15 bg-[#17152d]/95',
      }
    : {
        page: 'bg-[#f4f3ff] text-slate-900',
        nav: 'border-slate-900/10',
        glass: 'border-white/70 bg-white/60',
        muted: 'text-slate-600',
        subtle: 'text-slate-500',
        input: 'text-slate-900 placeholder:text-slate-400',
        card: 'border-white/80 bg-white/65',
        footer: 'border-slate-900/10',
        mobile: 'border-white/80 bg-white/95',
      }

  const eventGradients = [
    'from-violet-500/30 to-blue-500/20',
    'from-pink-500/30 to-purple-500/20',
    'from-blue-500/30 to-cyan-500/20',
  ]

  return (
    <main
      className={`relative min-h-screen overflow-hidden transition-colors duration-500 ${theme.page}`}
    >
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div
          className={`absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full blur-[150px] ${
            isDark ? 'bg-violet-600/20' : 'bg-violet-400/30'
          }`}
        />

        <div
          className={`absolute right-[-100px] top-[300px] h-[450px] w-[450px] rounded-full blur-[150px] ${
            isDark ? 'bg-blue-500/15' : 'bg-blue-400/25'
          }`}
        />

        <div
          className={`absolute bottom-[-150px] left-[35%] h-[400px] w-[400px] rounded-full blur-[150px] ${
            isDark ? 'bg-fuchsia-600/10' : 'bg-fuchsia-400/20'
          }`}
        />
      </div>

      <div className="relative z-10">
        {/* Navbar */}
        <nav
          className={`mx-auto flex max-w-7xl items-center justify-between border-b px-6 py-6 lg:px-10 ${theme.nav}`}
        >
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/30 bg-violet-500/15 shadow-lg shadow-violet-500/10 backdrop-blur-xl">
              <Ticket className="h-5 w-5 text-violet-500" />
            </div>

            <span className="text-xl font-bold tracking-tight">
              Event<span className="text-violet-500">Aura</span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <div className={`hidden items-center gap-9 text-sm md:flex ${theme.muted}`}>
            <a href="#home" className="transition hover:text-violet-500">
              Home
            </a>

            <a href="#events" className="transition hover:text-violet-500">
              Explore Events
            </a>

            <a href="#about" className="transition hover:text-violet-500">
              About
            </a>
          </div>

          <div className="flex items-center gap-3">
            {/* Dark / Light toggle */}
            <button
              onClick={() => setIsDark((current) => !current)}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              className={`rounded-full border p-2.5 backdrop-blur-xl transition hover:scale-105 ${theme.glass}`}
            >
              {isDark ? (
                <Sun className="h-5 w-5 text-amber-300" />
              ) : (
                <Moon className="h-5 w-5 text-violet-600" />
              )}
            </button>

            {/* Desktop authentication links */}
            <div className="hidden items-center gap-3 md:flex">
              {isAuthenticated ? (
                <>
                  <Link
                    to={
                      user?.role === 'organizer'
                        ? '/organizer/dashboard'
                        : '/dashboard'
                    }
                    className={`text-sm transition hover:text-violet-500 ${theme.muted}`}
                  >
                    {user?.role === 'organizer'
                      ? 'Organizer Dashboard'
                      : 'Dashboard'}
                  </Link>

                  <span className={`text-sm ${theme.muted}`}>
                    Welcome, {user?.name}
                  </span>

                  <button
                    onClick={logout}
                    className="rounded-full border border-red-400/30 px-5 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={`rounded-full px-5 py-2.5 text-sm transition hover:text-violet-500 ${theme.muted}`}
                  >
                    Log in
                  </Link>

                  <Link
                    to="/register"
                    className="rounded-full border border-violet-400/30 bg-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-500"
                  >
                    Get Started
                    <ArrowRight className="ml-1 inline h-4 w-4" />
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              className={`rounded-xl border p-2 md:hidden ${theme.glass}`}
              onClick={() => setMenuOpen((current) => !current)}
              aria-label="Toggle navigation"
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </nav>

        {/* Mobile navigation */}
        {menuOpen && (
          <div
            className={`mx-6 mt-3 rounded-2xl border p-5 shadow-xl backdrop-blur-2xl md:hidden ${theme.mobile}`}
          >
            <div className={`flex flex-col gap-4 text-sm ${theme.muted}`}>
              <a href="#home" onClick={() => setMenuOpen(false)}>
                Home
              </a>

              <a href="#events" onClick={() => setMenuOpen(false)}>
                Explore Events
              </a>

              <a href="#about" onClick={() => setMenuOpen(false)}>
                About
              </a>

              <div className={`border-t pt-4 ${theme.nav}`}>
                {isAuthenticated ? (
                  <>
                    <p className="py-2 text-sm">
                      Welcome, {user?.name}
                    </p>

                    <Link
                      to={
                        user?.role === 'organizer'
                          ? '/organizer/dashboard'
                          : '/dashboard'
                      }
                      onClick={() => setMenuOpen(false)}
                      className="block py-2 text-violet-400"
                    >
                      {user?.role === 'organizer'
                        ? 'Organizer Dashboard'
                        : 'Dashboard'}
                    </Link>

                    <button
                      onClick={() => {
                        logout()
                        setMenuOpen(false)
                      }}
                      className="mt-2 w-full rounded-xl border border-red-400/30 px-4 py-3 text-center text-red-400"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMenuOpen(false)}
                      className="block py-2 hover:text-violet-500"
                    >
                      Log in
                    </Link>

                    <Link
                      to="/register"
                      onClick={() => setMenuOpen(false)}
                      className="mt-2 block rounded-xl bg-violet-600 px-4 py-3 text-center font-semibold text-white"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Hero section */}
        <section
          id="home"
          className="mx-auto max-w-7xl px-6 pb-20 pt-20 text-center lg:px-10 lg:pt-28"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="mx-auto mb-7 flex w-fit items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-xs font-medium text-violet-500 backdrop-blur-xl">
              <Sparkles className="h-4 w-4" />
              DISCOVER EXPERIENCES THAT MATTER
            </div>

            <h1 className="mx-auto max-w-4xl text-5xl font-semibold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
              Moments become
              <br />
              <span className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-blue-500 bg-clip-text text-transparent">
                unforgettable.
              </span>
            </h1>

            <p className={`mx-auto mt-7 max-w-2xl text-base leading-8 sm:text-lg ${theme.muted}`}>
              Discover incredible events, connect with amazing people,
              and create memories worth remembering.
            </p>

            {/* Event search */}
            <div
              className={`mx-auto mt-11 flex max-w-3xl flex-col gap-3 rounded-3xl border p-3 shadow-2xl backdrop-blur-2xl sm:flex-row sm:items-center sm:rounded-full ${theme.glass}`}
            >
              <div className="flex flex-1 items-center gap-3 px-4">
                <Search className="h-5 w-5 shrink-0 text-violet-500" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search events or locations..."
                  className={`w-full bg-transparent py-3 text-sm outline-none ${theme.input}`}
                />
              </div>

              <button
                onClick={() =>
                  document.getElementById('events')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }
                className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:scale-[1.02]"
              >
                Explore Events
                <ArrowRight className="ml-2 inline h-4 w-4" />
              </button>
            </div>
          </motion.div>

          {/* Introductory highlights */}
          <div className="mx-auto mt-20 grid max-w-2xl grid-cols-3 gap-5">
            {[
              ['Discover', 'New experiences'],
              ['Connect', 'With people'],
              ['Experience', 'Special moments'],
            ].map(([heading, label]) => (
              <div key={heading}>
                <p className="text-lg font-semibold sm:text-xl">
                  {heading}
                </p>

                <p className={`mt-2 text-xs sm:text-sm ${theme.subtle}`}>
                  {label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Events section */}
        <section
          id="events"
          className="mx-auto max-w-7xl px-6 pb-28 lg:px-10"
        >
          <div className="mb-10">
            <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-violet-500">
              DISCOVER SOMETHING NEW
            </p>

            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Upcoming events
            </h2>

            <p className={`mt-3 text-sm ${theme.muted}`}>
              Find your next unforgettable experience.
            </p>
          </div>

          {loading && (
            <p className={`py-16 text-center ${theme.muted}`}>
              Loading upcoming events...
            </p>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-6 text-center text-red-500">
              {error}

              <button
                onClick={() => window.location.reload()}
                className="ml-2 underline"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && filteredEvents.length === 0 && (
            <div
              className={`rounded-3xl border p-12 text-center backdrop-blur-xl ${theme.card}`}
            >
              <Ticket className="mx-auto mb-4 h-10 w-10 text-violet-500" />

              <h3 className="text-lg font-semibold">
                {search ? 'No matching events found' : 'No upcoming events yet'}
              </h3>

              <p className={`mt-2 text-sm ${theme.muted}`}>
                {search
                  ? 'Try searching with a different event name or location.'
                  : 'Check back soon for exciting new experiences.'}
              </p>
            </div>
          )}

          {!loading && !error && filteredEvents.length > 0 && (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((event, index) => (
                <motion.article
                  key={event._id || event.id}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`group overflow-hidden rounded-3xl border shadow-xl backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:border-violet-400/40 ${theme.card}`}
                >
                  <div
                    className={`relative flex h-52 items-center justify-center overflow-hidden bg-gradient-to-br ${eventGradients[index % eventGradients.length]}`}
                  >
                    <div className="absolute inset-0 bg-violet-500/5" />

                    <div className="rounded-3xl border border-white/30 bg-white/15 p-7 shadow-xl backdrop-blur-2xl transition duration-500 group-hover:scale-110">
                      <Ticket className="h-12 w-12 text-violet-500" />
                    </div>

                    <span className="absolute bottom-4 left-5 rounded-full border border-white/30 bg-black/20 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-white backdrop-blur-xl">
                      EVENT
                    </span>
                  </div>

                  <div className="p-6">
                    <h3 className="text-lg font-semibold">
                      {event.title}
                    </h3>

                    <div className={`mt-5 space-y-3 text-sm ${theme.muted}`}>
                      <p>
                        <CalendarDays className="mr-2 inline h-4 w-4 text-violet-500" />
                        {formatDate(event.date)}
                      </p>

                      <p>
                        <MapPin className="mr-2 inline h-4 w-4 text-violet-500" />
                        {event.location}
                      </p>
                    </div>

                    <div
                      className={`mt-6 flex items-center justify-between border-t pt-5 ${theme.nav}`}
                    >
                      <div>
                        <p className={`text-xs ${theme.subtle}`}>
                          Ticket price
                        </p>

                        <p className="mt-1 text-xl font-semibold">
                          ₹{event.ticketPrice}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className={`text-xs ${theme.subtle}`}>
                          Available seats
                        </p>

                        <p className="mt-1 text-sm font-semibold">
                          {event.availableSeats ?? '—'}
                        </p>
                      </div>
                    </div>

                    {/* View event details */}
                    <Link
                      to={`/events/${event._id || event.id}`}
                      className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 font-semibold text-white transition hover:opacity-90"
                    >
                      View Details
                      <ArrowRight size={18} />
                    </Link>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer
          id="about"
          className={`border-t px-6 py-8 text-center ${theme.footer}`}
        >
          <p className={`text-sm ${theme.subtle}`}>
            © 2026 EventAura. Made for unforgettable moments.
          </p>
        </footer>
      </div>
    </main>
  )
}

// Protect routes based on authentication and user role
function ProtectedRoute({ children, allowedRole }) {
  const { user, isAuthenticated, authLoading } = useAuth()

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080817] text-white">
        Checking authentication...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (user?.role !== allowedRole) {
    return (
      <Navigate
        to={user?.role === 'organizer' ? '/organizer/dashboard' : '/dashboard'}
        replace
      />
    )
  }

  return children
}

// Application routes
function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route path="/login" element={<Login />} />

      {/* Password recovery */}
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      <Route path="/register" element={<Register />} />

      {/* Event details and booking */}
      <Route path="/events/:id" element={<EventDetails />} />

      {/* Customer dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRole="customer">
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Organizer dashboard */}
      <Route
        path="/organizer/dashboard"
        element={
          <ProtectedRoute allowedRole="organizer">
            <OrganizerDashboard />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<HomePage />} />
    </Routes>
  )
}

export default App
