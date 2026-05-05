const express = require("express");
const router = express.Router();
const Reservation = require("../models/Reservation");
const Event = require("../models/Event");
const { authMiddleware, adminMiddleware } = require("../middleware/authMiddleware");


// ==========================
// BOOK SEAT
// ==========================
router.post("/book", authMiddleware, async (req, res) => {
  try {
    const { eventId, userEmail } = req.body;

    if (!eventId || !userEmail) {
      return res.status(400).json({ message: "eventId and userEmail required" });
    }

    const emailLower = userEmail.toLowerCase();

    // prevent duplicate booking
    const existing = await Reservation.findOne({
      eventId,
      userEmail: emailLower
    });

    if (existing) {
      return res.status(400).json({ message: "User already booked this event" });
    }

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const confirmedCount = await Reservation.countDocuments({
      eventId,
      status: "confirmed"
    });

    let status = "confirmed";

    if (confirmedCount >= event.capacity) {
      status = "waiting";
    }

    const reservation = new Reservation({
      eventId,
      userEmail: emailLower,
      status
    });

    await reservation.save();

    res.json(reservation);
  } catch (err) {
    res.status(500).json({ message: "Booking failed" });
  }
});


// ==========================
// GET ALL RESERVATIONS
// ==========================
router.get("/", authMiddleware, async (req, res) => {
  const data = await Reservation.find().populate("eventId");
  res.json(data);
});


// ==========================
// CHECK-IN
// ==========================
router.post("/checkin", authMiddleware, async (req, res) => {
  try {
    const { reservationId } = req.body;

    const reservation = await Reservation.findById(reservationId);

    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found" });
    }

    await Reservation.updateOne(
      { _id: reservationId },
      { $set: { checkedIn: true } }
    );

    res.json({ message: "Checked in successfully" });
  } catch (err) {
    res.status(500).json({ message: "Check-in failed" });
  }
});


// ==========================
// PROMOTE WAITING LIST
// ==========================
router.post("/promote", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { eventId } = req.body;

    const noShows = await Reservation.find({
      eventId,
      status: "confirmed",
      checkedIn: false
    });

    const freeSeats = noShows.length;

    // remove no-shows
    await Reservation.deleteMany({
      eventId,
      status: "confirmed",
      checkedIn: false
    });

    // get waiting users
    const waiting = await Reservation.find({
      eventId,
      status: "waiting"
    })
      .sort({ createdAt: 1 })
      .limit(freeSeats);

    // promote them
    for (let r of waiting) {
      r.status = "confirmed";
      await r.save();
    }

    res.json({
      message: "Waiting list promoted",
      removed: noShows.length,
      promoted: waiting.length
    });
  } catch (err) {
    res.status(500).json({ message: "Promotion failed" });
  }
});


// ==========================
// GET COUNT (IMPORTANT FOR FRONTEND)
// ==========================
const mongoose = require("mongoose");

router.get("/count/:eventId", authMiddleware, async (req, res) => {
  try {
    const { eventId } = req.params;

    const eventObjectId = new mongoose.Types.ObjectId(eventId);

    const confirmed = await Reservation.countDocuments({
      eventId: eventObjectId,
      status: "confirmed"
    });

    const waiting = await Reservation.countDocuments({
      eventId: eventObjectId,
      status: "waiting"
    });

    res.json({ confirmed, waiting });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Count fetch failed" });
  }
});
// Delete all reservations (for testing)
router.delete("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Reservation.deleteMany({});
    res.json({ message: "All reservations deleted" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed" });
  }
});

module.exports = router;