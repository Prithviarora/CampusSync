import React, { useEffect, useState } from 'react';
import API from '../api';

export default function AdminPanel({ onBack }) {
  const [events, setEvents] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [checkingInId, setCheckingInId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);

  // Auto-refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [eventsRes, reservationsRes] = await Promise.all([
        API.get('/events'),
        API.get('/reservations'),
      ]);
      setEvents(eventsRes.data);
      setReservations(reservationsRes.data);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Group reservations by event
  const getReservationsForEvent = (eventId) => {
    return reservations.filter((r) => r.eventId === eventId);
  };

  // Calculate statistics for an event
  const getEventStats = (eventId) => {
    const eventReservations = getReservationsForEvent(eventId);
    const confirmed = eventReservations.filter((r) => r.status === 'confirmed').length;
    const waiting = eventReservations.filter((r) => r.status === 'waiting').length;
    const checkedIn = eventReservations.filter((r) => r.checkedIn).length;
    const noShows = eventReservations.filter(
      (r) => r.status === 'confirmed' && !r.checkedIn
    ).length;

    return { confirmed, waiting, checkedIn, noShows, total: eventReservations.length };
  };

  // Handle check-in
  const handleCheckIn = async (reservationId) => {
    setCheckingInId(reservationId);
    try {
      await API.post('/reservations/checkin', { reservationId });
      alert('Check-in successful!');
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Check-in failed');
    } finally {
      setCheckingInId(null);
    }
  };

  // Get status badge component
  const getStatusBadge = (reservation) => {
    if (reservation.checkedIn) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500/20 text-blue-400 text-xs font-semibold rounded-full">
          ✅ Checked In
        </span>
      );
    }

    if (reservation.status === 'confirmed') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full">
          ✓ Confirmed
        </span>
      );
    }

    if (reservation.status === 'waiting') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs font-semibold rounded-full">
          ⏳ Waiting
        </span>
      );
    }
  };

  const getNoShowBadge = (reservation) => {
    if (reservation.status === 'confirmed' && !reservation.checkedIn) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-500/20 text-red-400 text-xs font-semibold rounded-full">
          ⚠️ No-Show
        </span>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <p className="text-slate-400 text-lg text-center">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Admin Dashboard</h1>
            <p className="text-slate-400">Monitor all event bookings and check-ins</p>
          </div>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-semibold transition-all"
          >
            ← Back to Booking
          </button>
        </div>

        {/* Events and Reservations */}
        <div className="space-y-6">
          {events.map((event) => {
            const stats = getEventStats(event._id);
            const eventReservations = getReservationsForEvent(event._id);

            return (
              <div
                key={event._id}
                className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 overflow-hidden"
              >
                {/* Event Header */}
                <div className="bg-gradient-to-r from-slate-800 to-slate-700 p-6 border-b border-slate-700">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-2">{event.name}</h2>
                      <p className="text-slate-300 flex items-center gap-2">
                        <span>📅</span>
                        <span>
                          {event.date} • {event.startTime}
                        </span>
                      </p>
                      <p className="text-slate-400 text-sm mt-1">
                        Capacity: <span className="font-semibold">{event.capacity}</span>
                      </p>
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <div className="bg-slate-900/50 rounded-lg p-3">
                      <p className="text-xs text-slate-400 mb-1">Total</p>
                      <p className="text-2xl font-bold text-white">{stats.total}</p>
                    </div>
                    <div className="bg-green-500/10 rounded-lg p-3">
                      <p className="text-xs text-slate-400 mb-1">Confirmed</p>
                      <p className="text-2xl font-bold text-green-400">{stats.confirmed}</p>
                    </div>
                    <div className="bg-yellow-500/10 rounded-lg p-3">
                      <p className="text-xs text-slate-400 mb-1">Waiting</p>
                      <p className="text-2xl font-bold text-yellow-400">{stats.waiting}</p>
                    </div>
                    <div className="bg-blue-500/10 rounded-lg p-3">
                      <p className="text-xs text-slate-400 mb-1">Checked In</p>
                      <p className="text-2xl font-bold text-blue-400">{stats.checkedIn}</p>
                    </div>
                    <div className="bg-red-500/10 rounded-lg p-3">
                      <p className="text-xs text-slate-400 mb-1">No-Shows</p>
                      <p className="text-2xl font-bold text-red-400">{stats.noShows}</p>
                    </div>
                  </div>
                </div>

                {/* Reservations List */}
                <div className="p-6">
                  {eventReservations.length === 0 ? (
                    <p className="text-slate-400 text-center py-8">No reservations yet</p>
                  ) : (
                    <div className="space-y-3">
                      {eventReservations.map((reservation) => (
                        <div
                          key={reservation._id}
                          className="bg-slate-700/50 rounded-lg p-4 flex items-center justify-between hover:bg-slate-700/70 transition-all"
                        >
                          <div className="flex-1">
                            <p className="text-white font-medium">{reservation.userEmail}</p>
                            <div className="flex gap-2 mt-2 flex-wrap">
                              {getStatusBadge(reservation)}
                              {getNoShowBadge(reservation)}
                            </div>
                          </div>

                          {/* Check-in Button */}
                          {reservation.status === 'confirmed' && !reservation.checkedIn && (
                            <button
                              onClick={() => handleCheckIn(reservation._id)}
                              disabled={checkingInId === reservation._id}
                              className="ml-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                            >
                              {checkingInId === reservation._id ? 'Checking In...' : 'Check In'}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {events.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-400 text-lg">No events available</p>
          </div>
        )}
      </div>
    </div>
  );
}
