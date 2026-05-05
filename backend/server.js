const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// 👉 Import routes
const userRoutes = require("./routes/userRoutes");
const roomRoutes = require("./routes/roomRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const eventRoutes = require("./routes/eventRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const cron = require("node-cron");
const Reservation = require("./models/Reservation");
const Event = require("./models/Event");

const app = express();

// 👉 Middleware
app.use(cors());
app.use(express.json());

// 👉 Routes
app.use("/api/users", userRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/reservations", reservationRoutes);

// ⏱ Auto-promotion every minute
// ⏱ Auto-promotion every minute
cron.schedule("* * * * *", async () => {
  console.log("Running auto-promotion check...");

  try {
    const now = new Date();
    const events = await Event.find();

    for (let event of events) {
      const eventStart = new Date(`${event.date}T${event.startTime}:00`);
      const diff = (now - eventStart) / (1000 * 60);

      if (diff >= 10) {
        console.log("Auto-promoting event:", event._id);

        const noShows = await Reservation.find({
          eventId: event._id,
          status: "confirmed",
          checkedIn: false
        });

        const freeSeats = noShows.length;

        if (freeSeats === 0) continue;

        await Reservation.deleteMany({
          eventId: event._id,
          status: "confirmed",
          checkedIn: false
        });

        const waiting = await Reservation.find({
          eventId: event._id,
          status: "waiting"
        })
        .sort({ createdAt: 1 })
        .limit(freeSeats);

        for (let r of waiting) {
          r.status = "confirmed";
          await r.save();
        }

        console.log("Promoted:", waiting.length);
      }
    }
  } catch (err) {
    console.error("Cron error:", err);
  }
});

// 👉 MongoDB connection
mongoose.connect("mongodb://localhost:27017/campusSyncDB")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// 👉 Test route
app.get("/", (req, res) => {
  res.send("CampusSync Backend Running");
});

// 👉 Start server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});