
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Ticket,
  IndianRupee,
  Users,
  RefreshCw,
  Plus,
  MapPin,
  X,
  Pencil,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const initialForm = {
  title: '',
  description: '',
  location: '',
  date: '',
  ticketPrice: '',
  totalSeats: '',
}

const toLocalDateTime = (date) => {
  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) return ''

  const localDate = new Date(
    parsed.getTime() - parsed.getTimezoneOffset() * 60000
  )

  return localDate.toISOString().slice(0, 16)
}

export default function OrganizerDashboard() {
  const { user, authLoading } = useAuth()

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)

  const [form, setForm] = useState(initialForm)
  const [creating, setCreating] = useState(false)
  const [updating, setUpdating] = useState(false)

  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchEvents = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/events/my-events')
      setEvents(response.data.events || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load your events. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!authLoading && user?.role === 'organizer') {
      fetchEvents()
    }
  }, [authLoading, user])

  const handleFormChange = (e) => {
    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingEvent(null)
    setForm(initialForm)
    setFormError('')
  }

  const openCreateForm = () => {
    setEditingEvent(null)
    setForm(initialForm)
    setFormError('')
    setSuccess('')
    setShowForm(true)
  }

  const handleCreateEvent = async (e) => {
    e.preventDefault()

    setFormError('')
    setSuccess('')

    if (new Date(form.date).getTime() <= Date.now()) {
      setFormError('Please select a future date and time.')
      return
    }

    try {
      setCreating(true)

      const eventData = {
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        date: new Date(form.date).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        totalSeats: Number(form.totalSeats),
      }

      await api.post('/events', eventData)

      setForm(initialForm)
      setShowForm(false)
      setSuccess('Your event has been created successfully!')

      await fetchEvents()
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
        'Unable to create event. Please check your details and try again.'
      )
    } finally {
      setCreating(false)
    }
  }

  const handleEditEvent = (event) => {
    setEditingEvent(event)

    setForm({
      title: event.title || '',
      description: event.description || '',
      location: event.location || '',
      date: toLocalDateTime(event.date),
      ticketPrice: String(event.ticketPrice ?? ''),
      totalSeats: String(event.totalSeats ?? ''),
    })

    setFormError('')
    setSuccess('')
    setShowForm(true)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const handleUpdateEvent = async (e) => {
    e.preventDefault()

    setFormError('')
    setSuccess('')

    if (new Date(form.date).getTime() <= Date.now()) {
      setFormError('Please select a future date and time.')
      return
    }

    try {
      setUpdating(true)

      const eventData = {
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        date: new Date(form.date).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        totalSeats: Number(form.totalSeats),
      }

      await api.patch(`/events/${editingEvent._id}`, eventData)

      setForm(initialForm)
      setEditingEvent(null)
      setShowForm(false)
      setSuccess('Event updated successfully!')

      await fetchEvents()
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
        'Unable to update event. Please try again.'
      )
    } finally {
      setUpdating(false)
    }
  }

  const totalTicketsSold = events.reduce(
    (total, event) =>
      total + (event.totalSeats - event.availableSeats),
    0
  )

  const totalAvailableSeats = events.reduce(
    (total, event) => total + event.availableSeats,
    0
  )

  const totalRevenue = events.reduce(
    (total, event) =>
      total +
      (event.totalSeats - event.availableSeats) * event.ticketPrice,
    0
  )

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    const parsed = new Date(date)

    if (Number.isNaN(parsed.getTime())) {
      return 'Date unavailable'
    }

    return parsed.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  if (authLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080817] text-white">
        <div className="text-center">
          <RefreshCw
            className="mx-auto mb-4 animate-spin text-violet-400"
            size={30}
          />
          <p className="text-white/60">
            Loading organizer dashboard...
          </p>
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
            EVENTAURA ORGANIZER
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Welcome, {user?.name || 'Organizer'}!
          </h1>

          <p className="mt-2 text-white/50">
            Manage your events, track ticket sales, and monitor performance.
          </p>
        </section>

        {/* Dashboard statistics */}
        <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total events"
            value={events.length}
            icon={CalendarDays}
            color="text-violet-300"
          />

          <StatCard
            label="Tickets sold"
            value={totalTicketsSold}
            icon={Ticket}
            color="text-cyan-300"
          />

          <StatCard
            label="Available seats"
            value={totalAvailableSeats}
            icon={Users}
            color="text-emerald-300"
          />

          <StatCard
            label="Estimated revenue"
            value={`₹${totalRevenue.toLocaleString('en-IN')}`}
            icon={IndianRupee}
            color="text-amber-300"
          />
        </section>

        {/* Event management */}
        <section className="mb-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">
                Event management
              </h2>
              <p className="mt-1 text-sm text-white/50">
                Create and manage your events.
              </p>
            </div>

            <button
              onClick={() => {
                if (showForm) {
                  closeForm()
                } else {
                  openCreateForm()
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
            >
              {showForm ? <X size={17} /> : <Plus size={17} />}
              {showForm ? 'Close form' : 'Create event'}
            </button>
          </div>

          {success && (
            <div className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-300">
              {success}
            </div>
          )}

          {/* Create / Edit form */}
          {showForm && (
            <form
              onSubmit={
                editingEvent
                  ? handleUpdateEvent
                  : handleCreateEvent
              }
              className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl sm:p-7"
            >
              <h3 className="mb-6 text-xl font-semibold">
                {editingEvent ? 'Edit event' : 'Create a new event'}
              </h3>

              {formError && (
                <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
                  {formError}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm text-white/70">
                    Event title
                  </label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleFormChange}
                    placeholder="e.g. Tech Conference 2027"
                    required
                    maxLength={100}
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-violet-400"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm text-white/70">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleFormChange}
                    placeholder="Describe your event..."
                    required
                    rows={4}
                    className="w-full resize-y rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-violet-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-white/70">
                    Location
                  </label>
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleFormChange}
                    placeholder="e.g. Kolkata, India"
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-violet-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-white/70">
                    Date and time
                  </label>
                  <input
                    type="datetime-local"
                    name="date"
                    value={form.date}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none [color-scheme:dark] focus:border-violet-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-white/70">
                    Ticket price (₹)
                  </label>
                  <input
                    type="number"
                    name="ticketPrice"
                    value={form.ticketPrice}
                    onChange={handleFormChange}
                    placeholder="499"
                    min="0"
                    step="0.01"
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-violet-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-white/70">
                    Total seats
                  </label>
                  <input
                    type="number"
                    name="totalSeats"
                    value={form.totalSeats}
                    onChange={handleFormChange}
                    placeholder="100"
                    min="1"
                    step="1"
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-violet-400"
                  />
                </div>

              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={creating || updating}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {creating || updating ? (
                    <>
                      <RefreshCw size={17} className="animate-spin" />
                      {editingEvent ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      {editingEvent ? (
                        <Pencil size={17} />
                      ) : (
                        <Plus size={17} />
                      )}
                      {editingEvent ? 'Save changes' : 'Create event'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={creating || updating}
                  className="rounded-xl border border-white/10 px-6 py-3 text-sm text-white/70 transition hover:bg-white/10"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Existing events */}
        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">My events</h2>
              <p className="mt-1 text-sm text-white/50">
                All events created by you.
              </p>
            </div>

            <button
              onClick={fetchEvents}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2 text-sm transition hover:bg-white/10"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
              {error}
              <button
                onClick={fetchEvents}
                className="ml-2 underline"
              >
                Try again
              </button>
            </div>
          )}

          {!error && events.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] px-6 py-14 text-center">
              <CalendarDays
                className="mx-auto mb-4 text-white/30"
                size={40}
              />

              <h3 className="text-lg font-semibold">
                No events created yet
              </h3>

              <p className="mt-2 text-sm text-white/50">
                Create your first event to get started.
              </p>

              <button
                onClick={openCreateForm}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500"
              >
                <Plus size={17} />
                Create your first event
              </button>
            </div>
          )}

          <div className="space-y-4">
            {events.map((event) => {
              const sold = event.totalSeats - event.availableSeats

              return (
                <article
                  key={event._id}
                  className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold">
                        {event.title}
                      </h3>

                      <p className="mt-2 flex items-center gap-2 text-sm text-white/50">
                        <CalendarDays size={15} />
                        {formatDate(event.date)}
                      </p>

                      <p className="mt-2 flex items-center gap-2 text-sm text-white/50">
                        <MapPin size={15} />
                        {event.location}
                      </p>
                    </div>

                    <span className="rounded-full bg-violet-400/10 px-3 py-1 text-xs font-medium capitalize text-violet-300">
                      {event.status}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-white/40">
                        Tickets sold
                      </p>
                      <p className="mt-1 font-semibold">{sold}</p>
                    </div>

                    <div>
                      <p className="text-xs text-white/40">
                        Available seats
                      </p>
                      <p className="mt-1 font-semibold">
                        {event.availableSeats}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-white/40">
                        Ticket price
                      </p>
                      <p className="mt-1 font-semibold text-violet-300">
                        ₹{event.ticketPrice?.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  {/* Edit event button */}
                  <div className="mt-5 flex justify-end border-t border-white/10 pt-4">
                    <button
                      onClick={() => handleEditEvent(event)}
                      className="inline-flex items-center gap-2 rounded-xl border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-sm font-medium text-violet-300 transition hover:bg-violet-400/20"
                    >
                      <Pencil size={15} />
                      Edit event
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

      </div>
    </main>
  )
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-white/50">{label}</span>
        <Icon className={color} />
      </div>

      <p className="text-2xl font-bold">{value}</p>
    </div>
  )
}
