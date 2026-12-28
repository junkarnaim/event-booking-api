
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Ticket,
  Users,
  LoaderCircle,
  CheckCircle,
} from 'lucide-react'

import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function EventDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated, authLoading } = useAuth()

  const [event, setEvent] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)

  // Fetch event details
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await api.get(`/events/${id}`)
        setEvent(response.data.event)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load event details.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchEvent()
  }, [id])

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'long',
      timeStyle: 'short',
    })
  }

  // Book tickets
  const handleBooking = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    if (user?.role !== 'customer') {
      setError('Only customer accounts can book tickets.')
      return
    }

    try {
      setBooking(true)
      setError('')
      setSuccess(null)

      const response = await api.post('/bookings', {
        eventId: event._id,
        numberOfTickets: quantity,
      })

      setSuccess(response.data.booking)

      // Update available seats on screen
      setEvent((current) => ({
        ...current,
        availableSeats: current.availableSeats - quantity,
      }))
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Booking failed. Please try again.'
      )
    } finally {
      setBooking(false)
    }
  }

  if (loading || authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080817] text-white">
        <LoaderCircle className="animate-spin text-violet-400" size={32} />
      </main>
    )
  }

  if (!event) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#080817] px-6 text-white">
        <h1 className="text-2xl font-bold">Event unavailable</h1>
        <p className="mt-3 text-white/50">{error}</p>
        <Link to="/" className="mt-6 text-violet-400">
          Back to events
        </Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#080817] px-4 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">

        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-white/50 hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to events
        </Link>

        <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.05] backdrop-blur-xl">

          <div className="flex h-64 items-center justify-center bg-gradient-to-br from-violet-600/30 via-blue-500/20 to-fuchsia-500/30 sm:h-80">
            <Ticket size={80} className="text-violet-300/80" />
          </div>

          <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_320px]">

            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-violet-400">
                EVENT DETAILS
              </p>

              <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
                {event.title}
              </h1>

              <p className="mt-5 leading-8 text-white/60">
                {event.description}
              </p>

              <div className="mt-8 space-y-5 text-sm text-white/70">

                <p className="flex items-center gap-3">
                  <CalendarDays className="text-violet-400" />
                  {formatDate(event.date)}
                </p>

                <p className="flex items-center gap-3">
                  <MapPin className="text-violet-400" />
                  {event.location}
                </p>

                <p className="flex items-center gap-3">
                  <Users className="text-violet-400" />
                  {event.availableSeats} seats available
                </p>

              </div>
            </div>

            <aside className="h-fit rounded-2xl border border-white/10 bg-white/[0.04] p-6">

              <p className="text-sm text-white/50">Ticket price</p>

              <p className="mt-2 text-3xl font-bold text-violet-300">
                ₹{event.ticketPrice?.toLocaleString('en-IN')}
              </p>

              <div className="my-6 border-t border-white/10" />

              <label className="text-sm text-white/60">
                Number of tickets
              </label>

              <select
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="mt-3 w-full rounded-xl border border-white/10 bg-[#17152d] px-4 py-3 text-white outline-none focus:border-violet-400"
              >
                {Array.from(
                  { length: Math.min(10, event.availableSeats) },
                  (_, index) => index + 1
                ).map((number) => (
                  <option key={number} value={number}>
                    {number} {number === 1 ? 'ticket' : 'tickets'}
                  </option>
                ))}
              </select>

              <div className="mt-5 flex justify-between text-sm">
                <span className="text-white/50">Total amount</span>
                <strong>
                  ₹{(event.ticketPrice * quantity).toLocaleString('en-IN')}
                </strong>
              </div>

              {error && (
                <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">
                  {error}
                </p>
              )}

              {success && (
                <div className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4">
                  <CheckCircle className="mb-2 text-emerald-400" />
                  <p className="font-semibold text-emerald-300">
                    Booking confirmed!
                  </p>
                  <p className="mt-2 break-all text-xs text-white/60">
                    Reference: {success.bookingReference}
                  </p>
                  <Link
                    to="/dashboard"
                    className="mt-4 block text-sm text-violet-300 underline"
                  >
                    View my bookings
                  </Link>
                </div>
              )}

              {!success && (
                <button
                  onClick={handleBooking}
                  disabled={
                    booking ||
                    event.availableSeats < 1 ||
                    user?.role === 'organizer'
                  }
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3.5 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {booking ? (
                    <>
                      <LoaderCircle className="animate-spin" size={18} />
                      Booking...
                    </>
                  ) : (
                    'Book tickets'
                  )}
                </button>
              )}

              {!isAuthenticated && (
                <p className="mt-3 text-center text-xs text-white/40">
                  You will be asked to log in before booking.
                </p>
              )}

            </aside>
          </div>
        </section>
      </div>
    </main>
  )
}
