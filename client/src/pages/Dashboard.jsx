
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Ticket,
  IndianRupee,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react'
import { useAuth } from '../context/authContext'
import api from '../services/api'

export default function Dashboard() {
  const { user, authLoading } = useAuth()

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchBookings = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/bookings/my-bookings')
      setBookings(response.data.bookings || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load your bookings. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
  if (authLoading || !user) return

  let cancelled = false

  const loadBookings = async () => {
    try {
      const response = await api.get('/bookings/my-bookings')

      if (!cancelled) {
        setBookings(response.data.bookings || [])
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err.response?.data?.message ||
            'Unable to load your bookings. Please try again.'
        )
      }
    } finally {
      if (!cancelled) {
        setLoading(false)
      }
    }
  }

  loadBookings()

  return () => {
    cancelled = true
  }
}, [authLoading, user])

  const totalTickets = bookings.reduce(
    (total, booking) => total + (booking.numberOfTickets || 0),
    0
  )

  const totalSpent = bookings.reduce(
    (total, booking) => total + (booking.totalAmount || 0),
    0
  )

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return 'Date unavailable'

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  if (authLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080817] text-white">
        <div className="text-center">
          <RefreshCw className="mx-auto mb-4 animate-spin text-violet-400" size={30} />
          <p className="text-white/60">Loading your dashboard...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#080817] px-4 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">

        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to events
        </Link>

        <section className="mb-8">
          <p className="mb-2 text-sm font-medium tracking-widest text-violet-300">
            YOUR EVENTAURA
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Welcome, {user?.name || 'there'}!
          </h1>

          <p className="mt-2 text-white/50">
            Manage your profile and keep track of your event bookings.
          </p>
        </section>

        <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-white/50">Total bookings</span>
              <CalendarDays className="text-violet-300" />
            </div>
            <p className="text-3xl font-bold">{bookings.length}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-white/50">Tickets booked</span>
              <Ticket className="text-cyan-300" />
            </div>
            <p className="text-3xl font-bold">{totalTickets}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl sm:col-span-2 lg:col-span-1">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-white/50">Total spent</span>
              <IndianRupee className="text-emerald-300" />
            </div>
            <p className="text-3xl font-bold">
              ₹{totalSpent.toLocaleString('en-IN')}
            </p>
          </div>

        </section>

        <section className="mb-8 rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl">
          <h2 className="mb-4 text-lg font-semibold">Account information</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-white/40">Full name</p>
              <p className="mt-1 font-medium">{user?.name || 'Not available'}</p>
            </div>

            <div>
              <p className="text-xs text-white/40">Email address</p>
              <p className="mt-1 break-all font-medium">{user?.email || 'Not available'}</p>
            </div>

            <div>
              <p className="text-xs text-white/40">Account role</p>
              <p className="mt-1 capitalize font-medium">{user?.role || 'Customer'}</p>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">My bookings</h2>
              <p className="mt-1 text-sm text-white/50">
                Your event booking history.
              </p>
            </div>

            <button
              onClick={fetchBookings}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2 text-sm transition hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
              {error}
              <button
                onClick={fetchBookings}
                className="ml-2 underline"
              >
                Try again
              </button>
            </div>
          )}

          {!error && bookings.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] px-6 py-14 text-center">
              <Ticket className="mx-auto mb-4 text-white/30" size={38} />
              <h3 className="text-lg font-semibold">No bookings yet</h3>
              <p className="mt-2 text-sm text-white/50">
                Your confirmed event bookings will appear here.
              </p>
              <Link
                to="/"
                className="mt-6 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
              >
                Explore events
              </Link>
            </div>
          )}

          <div className="space-y-4">
            {bookings.map((booking) => (
              <article
                key={booking._id}
                className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {booking.event?.title || 'Event information unavailable'}
                    </h3>

                    <p className="mt-2 flex items-center gap-2 text-sm text-white/50">
                      <CalendarDays size={15} />
                      {formatDate(booking.event?.date)}
                    </p>

                    <p className="mt-2 text-sm text-white/50">
                      {booking.event?.location || 'Location unavailable'}
                    </p>
                  </div>

                  <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                    booking.status === 'confirmed'
                      ? 'bg-emerald-400/10 text-emerald-300'
                      : 'bg-white/10 text-white/60'
                  }`}>
                    {booking.status || 'Unknown'}
                  </span>
                </div>

                <div className="mt-5 grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-white/40">Booking reference</p>
                    <p className="mt-1 break-all text-sm font-medium">
                      {booking.bookingReference || 'Not available'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-white/40">Tickets</p>
                    <p className="mt-1 text-sm font-medium">
                      {booking.numberOfTickets}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-white/40">Amount paid</p>
                    <p className="mt-1 text-sm font-semibold text-violet-300">
                      ₹{(booking.totalAmount || 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

      </div>
    </main>
  )
}
