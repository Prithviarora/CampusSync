import React, { useState, useEffect, useRef } from "react";
import API from "./api";

// --- Toast Component ---
const Toast = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);
  return (
    <div className="fixed bottom-4 right-4 bg-green-600 text-white px-4 py-3 rounded shadow-lg animate-fade-in z-50 flex items-center gap-2">
      <span>🎉</span> {message}
    </div>
  );
};

// --- App Component ---
export default function App() {
  const [user, setUser] = useState(null);
  const [toastMsg, setToastMsg] = useState("");

  // Check localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem("campusSyncUser");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("campusSyncUser");
    localStorage.removeItem("campusSyncToken");
    setUser(null);
  };

  const showToast = (msg) => setToastMsg(msg);

  if (!user) {
    return <LoginScreen onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans">
      {/* Navbar */}
      <nav className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center font-bold text-xl">
            C
          </div>
          <h1 className="text-xl font-bold tracking-tight">CampusSync</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-slate-300 text-sm">
            Welcome, <span className="font-semibold text-white">{user.name}</span>
            <span className="ml-2 px-2 py-0.5 bg-slate-700 rounded text-xs">
              {user.role.toUpperCase()}
            </span>
          </span>
          <button
            onClick={handleLogout}
            className="text-sm px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded transition-colors"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-6">
        {user.role === "admin" ? (
          <AdminDashboard user={user} />
        ) : (
          <StudentDashboard user={user} showToast={showToast} />
        )}
      </main>

      {toastMsg && <Toast message={toastMsg} onClose={() => setToastMsg("")} />}
    </div>
  );
}

// --- Login Screen ---
function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminSecret, setAdminSecret] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const emailLower = email.toLowerCase();
    if (!emailLower.endsWith("@uni.edu")) {
      setError("Only @uni.edu emails are allowed.");
      return;
    }

    if (!isLoginMode) {
      if (!name.trim()) {
        setError("Name is required for registration.");
        return;
      }
      if (isAdmin && !adminSecret.trim()) {
        setError("Admin Secret Key is required.");
        return;
      }
    }

    setLoading(true);
    try {
      if (isLoginMode) {
        const res = await API.post("/users/login", { email: emailLower, password });
        localStorage.setItem("campusSyncToken", res.data.token);
        localStorage.setItem("campusSyncUser", JSON.stringify(res.data.user));
        onLogin(res.data.user);
      } else {
        const regRes = await API.post("/users/register", {
          name,
          email: emailLower,
          password,
          role: isAdmin ? "admin" : "student",
          adminSecret: isAdmin ? adminSecret : undefined
        });
        localStorage.setItem("campusSyncToken", regRes.data.token);
        localStorage.setItem("campusSyncUser", JSON.stringify(regRes.data.user));
        onLogin(regRes.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-3xl text-white mx-auto mb-4 shadow-lg">
            C
          </div>
          <h2 className="text-3xl font-bold text-slate-800">CampusSync</h2>
          <p className="text-slate-500 mt-2">Sign in or register to continue</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="flex bg-slate-100 rounded-lg p-1 mb-6">
            <button
              type="button"
              onClick={() => setIsLoginMode(true)}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${isLoginMode ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setIsLoginMode(false)}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${!isLoginMode ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
            >
              Register
            </button>
          </div>

          {!isLoginMode && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="John Doe"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              University Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="student@uni.edu"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          {!isLoginMode && (
            <div className="flex flex-col gap-3 bg-slate-50 p-4 rounded-lg border border-slate-200 mt-2">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="adminToggle"
                  checked={isAdmin}
                  onChange={(e) => setIsAdmin(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <label htmlFor="adminToggle" className="text-sm text-slate-700 font-medium cursor-pointer select-none">
                  Register as Society Admin
                </label>
              </div>

              {isAdmin && (
                <div className="animate-fade-in mt-2">
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    Admin Secret Key
                  </label>
                  <input
                    type="password"
                    required
                    value={adminSecret}
                    onChange={(e) => setAdminSecret(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm outline-none"
                    placeholder="Enter the secret key..."
                  />
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-all shadow-md active:scale-[0.98] disabled:opacity-70 mt-4"
          >
            {loading ? "Processing..." : (isLoginMode ? "Sign In" : "Create Account")}
          </button>
        </form>
      </div>
    </div>
  );
}

// --- Student Dashboard ---
function StudentDashboard({ user, showToast }) {
  const [events, setEvents] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const prevReservationsRef = useRef([]);

  const loadData = async () => {
    try {
      const [eventsRes, resRes] = await Promise.all([
        API.get("/events"),
        API.get("/reservations"),
      ]);
      setEvents(eventsRes.data);

      const allRes = resRes.data;
      const myRes = allRes.filter(r => r.userEmail.toLowerCase() === user.email.toLowerCase());

      // Check for waiting -> confirmed transitions
      if (prevReservationsRef.current.length > 0) {
        myRes.forEach(nr => {
          const or = prevReservationsRef.current.find(o => o._id === nr._id);
          if (or && or.status === "waiting" && nr.status === "confirmed") {
            showToast(`Your waitlist for ${nr.eventId?.name || 'an event'} was promoted to CONFIRMED!`);
          }
        });
      }

      prevReservationsRef.current = myRes;
      setReservations(allRes); // Keep all to calculate waitlist position
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const handleBook = async (eventId) => {
    try {
      await API.post("/reservations/book", { eventId, userEmail: user.email });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Booking failed");
    }
  };

  const handleCheckIn = async (reservationId) => {
    try {
      await API.post("/reservations/checkin", { reservationId });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Check-in failed");
    }
  };

  const myResList = reservations.filter(r => r.userEmail.toLowerCase() === user.email.toLowerCase());

  if (loading && events.length === 0) return <div className="p-8 text-center text-slate-500">Loading dashboard...</div>;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* My Bookings Section */}
      <section>
        <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <span>📚</span> My Bookings
        </h2>
        {myResList.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center text-slate-500">
            You haven't booked any events yet. Browse below to get started!
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {myResList.map(res => {
              const event = events.find(e => e._id === (res.eventId?._id || res.eventId));
              if (!event) return null;

              // Calculate waitlist position if waiting
              let waitPos = 0;
              if (res.status === "waiting") {
                const eventWaiting = reservations
                  .filter(r => r.eventId?._id === event._id && r.status === "waiting")
                  .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                waitPos = eventWaiting.findIndex(r => r._id === res._id) + 1;
              }

              return (
                <div key={res._id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 relative overflow-hidden">
                  {/* Status Banner */}
                  <div className={`absolute top-0 left-0 w-1 h-full ${res.checkedIn ? 'bg-blue-500' : res.status === 'confirmed' ? 'bg-green-500' : 'bg-amber-500'
                    }`} />

                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg text-slate-800">{event.name}</h3>
                    <StatusBadge status={res.checkedIn ? 'checkedIn' : res.status} />
                  </div>

                  <p className="text-sm text-slate-500 mb-1">📅 {event.date} • {event.startTime}</p>
                  {event.location && <p className="text-sm text-slate-500 mb-4">📍 {event.location}</p>}

                  {res.status === "waiting" && (
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-slate-600 mb-1 font-medium">
                        <span>Waiting List Position</span>
                        <span>#{waitPos}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-amber-400 h-2 rounded-full transition-all" style={{ width: `${Math.max(10, 100 - (waitPos * 10))}%` }}></div>
                      </div>
                    </div>
                  )}

                  {res.status === "confirmed" && !res.checkedIn && (
                    <button
                      onClick={() => handleCheckIn(res._id)}
                      className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition-colors"
                    >
                      Check In Now
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <hr className="border-slate-200" />

      {/* Available Events Section */}
      <section>
        <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <span>🎯</span> Browse Events
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {events.map(event => {
            const eventRes = reservations.filter(r => r.eventId?._id === event._id);
            const confirmedCount = eventRes.filter(r => r.status === "confirmed").length;
            const myRes = myResList.find(r => (r.eventId?._id || r.eventId) === event._id);
            const isFull = confirmedCount >= event.capacity;

            return (
              <div key={event._id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col">
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-slate-800 mb-1">{event.name}</h3>
                  <p className="text-sm text-slate-500 mb-1">📅 {event.date} • {event.startTime}</p>
                  {event.location && <p className="text-sm text-slate-500 mb-3">📍 {event.location}</p>}
                  <div className="flex items-center gap-4 text-sm mb-4">
                    <div className="bg-slate-50 px-2 py-1 rounded border border-slate-100">
                      <span className="text-slate-500">Capacity: </span>
                      <span className="font-semibold">{event.capacity}</span>
                    </div>
                    <div className="bg-slate-50 px-2 py-1 rounded border border-slate-100">
                      <span className="text-slate-500">Booked: </span>
                      <span className={`font-semibold ${isFull ? 'text-amber-600' : 'text-green-600'}`}>{confirmedCount}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleBook(event._id)}
                  disabled={!!myRes}
                  className={`w-full py-2 rounded-lg font-medium transition-colors ${myRes
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : isFull
                      ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                      : 'bg-slate-800 text-white hover:bg-slate-700'
                    }`}
                >
                  {myRes ? 'Already Booked' : isFull ? 'Join Waitlist' : 'Book Seat'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

// --- Admin Dashboard ---
function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [logs, setLogs] = useState([]);
  const [countdown, setCountdown] = useState(60);
  const prevResRef = useRef([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const loadData = async () => {
    try {
      const [eventsRes, resRes] = await Promise.all([
        API.get("/events"),
        API.get("/reservations"),
      ]);
      setEvents(eventsRes.data);

      const newRes = resRes.data;

      // Generate activity logs based on changes
      if (prevResRef.current.length > 0) {
        const newLogs = [];
        const old = prevResRef.current;

        newRes.forEach(nr => {
          const or = old.find(o => o._id === nr._id);
          const evName = nr.eventId?.name || 'Event';

          if (!or) {
            newLogs.push({ time: new Date(), msg: `New booking: ${nr.userEmail} for ${evName}` });
          } else {
            if (or.status === 'waiting' && nr.status === 'confirmed') {
              newLogs.push({ time: new Date(), msg: `Promoted: ${nr.userEmail} -> confirmed (${evName})`, type: 'promote' });
            }
            if (!or.checkedIn && nr.checkedIn) {
              newLogs.push({ time: new Date(), msg: `Check-in: ${nr.userEmail} checked in (${evName})`, type: 'checkin' });
            }
          }
        });

        // Check for deletions (no-shows being removed)
        old.forEach(or => {
          if (!newRes.find(nr => nr._id === or._id)) {
            newLogs.push({ time: new Date(), msg: `Removed: No-show ${or.userEmail} from ${or.eventId?.name || 'Event'}`, type: 'remove' });
          }
        });

        if (newLogs.length > 0) {
          setLogs(prev => [...newLogs.reverse(), ...prev].slice(0, 50));
        }
      }

      prevResRef.current = newRes;
      setReservations(newRes);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  // Countdown timer for auto-promoter visual
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          // Visually trigger promote check (though backend cron does it)
          // We can also fire API.post('/reservations/promote', {eventId}) for all events to force it
          events.forEach(e => API.post('/reservations/promote', { eventId: e._id }).catch(() => { }));
          return 60;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [events]);

  const handleAdminCheckIn = async (reservationId) => {
    try {
      await API.post("/reservations/checkin", { reservationId });
      loadData();
    } catch (err) {
      alert("Check-in failed");
    }
  };

  const handleSaveEvent = async (eventData) => {
    try {
      if (editingEvent) {
        await API.put(`/events/${editingEvent._id}`, eventData);
      } else {
        await API.post("/events/create", eventData);
      }
      setIsModalOpen(false);
      setEditingEvent(null);
      loadData();
    } catch (err) {
      throw err; // Let the modal catch it to show the specific error
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (window.confirm("Are you sure you want to delete this event? This will also affect reservations.")) {
      try {
        await API.delete(`/events/${eventId}`);
        loadData();
      } catch (err) {
        alert("Failed to delete event");
      }
    }
  };

  // Stats
  const total = reservations.length;
  const confirmed = reservations.filter(r => r.status === "confirmed").length;
  const waiting = reservations.filter(r => r.status === "waiting").length;
  const checkedIn = reservations.filter(r => r.checkedIn).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-end mb-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Overview</h2>
          <p className="text-slate-500">Monitor all events and reservations</p>
        </div>
        <button
          onClick={() => { setEditingEvent(null); setIsModalOpen(true); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-colors"
        >
          ➕ New Event
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard title="Total Bookings" value={total} color="slate" />
        <StatCard title="Confirmed" value={confirmed} color="green" />
        <StatCard title="Waiting" value={waiting} color="amber" />
        <StatCard title="Checked In" value={checkedIn} color="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Events */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-bold text-slate-800">Event Details</h3>
          {events.map(event => (
            <AdminEventCard
              key={event._id}
              event={event}
              reservations={reservations.filter(r => r.eventId?._id === event._id)}
              onCheckIn={handleAdminCheckIn}
              onEdit={() => { setEditingEvent(event); setIsModalOpen(true); }}
              onDelete={() => handleDeleteEvent(event._id)}
            />
          ))}
        </div>

        {/* Right Col: Auto Promoter & Logs */}
        <div className="space-y-6">
          <div className="bg-slate-800 rounded-xl shadow-lg p-5 text-white">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <h3 className="font-bold">Auto-Promoter Active</h3>
            </div>
            <p className="text-slate-300 text-sm mb-4">
              Checks for no-shows 10 mins after event start and promotes waitlisted users.
            </p>
            <div className="bg-slate-900 rounded-lg p-4 text-center">
              <p className="text-xs text-slate-400 mb-1">Next check in</p>
              <p className="text-4xl font-mono font-bold text-emerald-400">00:{countdown.toString().padStart(2, '0')}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 h-[400px] flex flex-col">
            <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
              <span>⚡</span> Live Activity Log
            </h3>
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {logs.length === 0 ? (
                <p className="text-sm text-slate-400 text-center mt-10">No recent activity</p>
              ) : (
                logs.map((log, i) => (
                  <div key={i} className="text-sm border-l-2 pl-3 py-1 border-slate-200">
                    <p className="text-xs text-slate-400 mb-0.5">{log.time.toLocaleTimeString()}</p>
                    <p className={`text-slate-700 ${log.type === 'promote' ? 'text-green-600 font-medium' : log.type === 'checkin' ? 'text-blue-600' : log.type === 'remove' ? 'text-red-500 line-through' : ''}`}>
                      {log.msg}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <EventModal
          event={editingEvent}
          onClose={() => { setIsModalOpen(false); setEditingEvent(null); }}
          onSave={handleSaveEvent}
        />
      )}
    </div>
  );
}

// --- Sub-components ---

const StatCard = ({ title, value, color }) => {
  const colors = {
    slate: 'bg-slate-50 text-slate-700 border-slate-200',
    green: 'bg-green-50 text-green-700 border-green-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
  };
  return (
    <div className={`rounded-xl border p-4 ${colors[color]} shadow-sm`}>
      <p className="text-sm font-medium opacity-80">{title}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
};

const StatusBadge = ({ status }) => {
  if (status === "checkedIn") return <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">Checked In</span>;
  if (status === "confirmed") return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">Confirmed</span>;
  if (status === "waiting") return <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">Waiting</span>;
  return null;
};

const AdminEventCard = ({ event, reservations, onCheckIn, onEdit, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const confirmed = reservations.filter(r => r.status === "confirmed").length;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div
        className="p-5 cursor-pointer hover:bg-slate-50 transition-colors flex justify-between items-center"
        onClick={() => setExpanded(!expanded)}
      >
        <div>
          <h4 className="font-bold text-lg text-slate-800">{event.name}</h4>
          <p className="text-sm text-slate-500">📅 {event.date} • {event.startTime} | Capacity: {event.capacity}</p>
          {event.location && <p className="text-sm text-slate-500 mt-1">📍 {event.location}</p>}
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-slate-500">Booked</p>
            <p className="font-bold text-slate-800">{confirmed} / {event.capacity}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={(e) => { e.stopPropagation(); onEdit(); }} className="text-slate-500 hover:text-blue-600 p-1 text-lg">✏️</button>
            <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="text-slate-500 hover:text-red-600 p-1 text-lg">🗑️</button>
            <span className="text-slate-400 ml-2">{expanded ? '▲' : '▼'}</span>
          </div>
        </div>
      </div>

      {expanded && (
        <div className="bg-slate-50 p-5 border-t border-slate-200">
          {reservations.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-4">No reservations yet.</p>
          ) : (
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-slate-500 border-b border-slate-200">
                  <th className="pb-2 font-medium">Student Email</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map(res => (
                  <tr key={res._id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 font-medium text-slate-700">{res.userEmail}</td>
                    <td className="py-3"><StatusBadge status={res.checkedIn ? 'checkedIn' : res.status} /></td>
                    <td className="py-3 text-right">
                      {res.status === 'confirmed' && !res.checkedIn && (
                        <button
                          onClick={() => onCheckIn(res._id)}
                          className="text-xs bg-white border border-slate-300 hover:bg-slate-100 px-3 py-1.5 rounded transition-colors"
                        >
                          Manual Check-In
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

const EventModal = ({ event, onClose, onSave }) => {
  const [formData, setFormData] = useState(
    event || { name: "", date: "", startTime: "", endTime: "", capacity: "", organizer: "", location: "" }
  );
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSaving(true);
    try {
      await onSave({ ...formData, capacity: Number(formData.capacity) });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "An error occurred");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="bg-slate-800 p-4 flex justify-between items-center text-white">
          <h3 className="font-bold text-lg">{event ? "Edit Event" : "Create New Event"}</h3>
          <button onClick={onClose} className="text-slate-300 hover:text-white text-2xl">&times;</button>
        </div>

        {errorMsg && (
          <div className="mx-5 mt-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-200">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-5 space-y-4 pt-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Event Name</label>
            <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white text-slate-800" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
              <input required type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white text-slate-800" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Capacity</label>
              <input required type="number" min="1" value={formData.capacity} onChange={e => setFormData({ ...formData, capacity: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white text-slate-800" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
              <input required type="time" value={formData.startTime} onChange={e => setFormData({ ...formData, startTime: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white text-slate-800" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
              <input required type="time" value={formData.endTime} onChange={e => setFormData({ ...formData, endTime: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white text-slate-800" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Organizer</label>
              <input required type="text" value={formData.organizer} onChange={e => setFormData({ ...formData, organizer: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white text-slate-800" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Location / Venue</label>
              <input required type="text" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white text-slate-800" placeholder="e.g. Room 101" />
            </div>
          </div>
          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} disabled={saving} className="flex-1 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50">
              {saving ? "Saving..." : "Save Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};