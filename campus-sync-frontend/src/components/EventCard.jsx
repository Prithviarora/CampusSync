import React from 'react';

export default function EventCard({
  event,
  seatsLeft,
  waitingCount,
  onBook,
  isLoading,
  userReservation,
  onCheckIn,
  isCheckingIn,
}) {
  const isFull = seatsLeft <= 0;

  const getReservationStatusBadge = () => {
    if (!userReservation) return null;

    if (userReservation.checkedIn) {
      return (
        <span className="text-sm font-semibold text-blue-400 flex items-center gap-1">
          ✅ Checked In
        </span>
      );
    }

    if (userReservation.status === "confirmed") {
      return (
        <span className="text-sm font-semibold text-green-400 flex items-center gap-1">
          ✓ Confirmed
        </span>
      );
    }

    if (userReservation.status === "waiting") {
      return (
        <span className="text-sm font-semibold text-yellow-400 flex items-center gap-1">
          ⏳ On Waiting List
        </span>
      );
    }
  };

  return (
    <div
      className="group bg-slate-800 rounded-xl shadow-lg p-6 mb-4
                 border border-slate-700 hover:border-purple-500
                 transition-all duration-300 hover:shadow-xl hover:-translate-y-1
                 animate-fade-in"
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-xl font-bold text-white flex-1">{event.name}</h3>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
          isFull 
            ? 'bg-yellow-500/20 text-yellow-400' 
            : 'bg-green-500/20 text-green-400'
        }`}>
          {isFull ? 'Full (Waiting Open)' : 'Available'}
        </span>
      </div>

      <div className="space-y-2 mb-4">
        <p className="text-slate-300 text-sm flex items-center gap-2">
          <span className="text-blue-400">📅</span>
          <span>{event.date} • {event.startTime}</span>
        </p>

        {/* User's Reservation Status */}
        {getReservationStatusBadge() && (
          <div className="bg-slate-700/50 rounded-lg p-3">
            <p className="text-xs text-slate-400 mb-1">Your Booking</p>
            <div>{getReservationStatusBadge()}</div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-700/50 rounded-lg p-3">
            <p className="text-xs text-slate-400 mb-1">Seats Available</p>
            <p className="text-2xl font-bold text-green-400">{Math.max(0, seatsLeft)}</p>
          </div>
          <div className="bg-slate-700/50 rounded-lg p-3">
            <p className="text-xs text-slate-400 mb-1">Waiting List</p>
            <p className="text-2xl font-bold text-yellow-400">{waitingCount}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {/* Check-in Button (Only show if confirmed and not checked in) */}
        {userReservation && userReservation.status === "confirmed" && !userReservation.checkedIn && (
          <button
            onClick={() => onCheckIn(userReservation._id)}
            disabled={isCheckingIn}
            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white
                     rounded-lg font-semibold transition-all duration-200
                     active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCheckingIn ? 'Checking In...' : 'Check In'}
          </button>
        )}

        {/* Book/Join Waiting List Button */}
        <button
          onClick={() => onBook(event._id)}
          disabled={isLoading || !!userReservation}
          className={`${userReservation ? 'flex-1' : 'w-full'} px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white
                   rounded-lg font-semibold transition-all duration-200
                   active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isLoading ? 'Processing...' : userReservation ? 'Already Booked' : isFull ? 'Join Waiting List' : 'Book Seat'}
        </button>
      </div>
    </div>
  );
}
