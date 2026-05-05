const express = require("express");
const router = express.Router();
const Booking = require("../models/Booking");

// Create booking (with conflict check)
router.post("/create", async (req, res) => {
  try {
    const { roomId, date, startTime, endTime, society } = req.body;

    const conflict = await Booking.findOne({
      roomId,
      date,
      $or: [
        { startTime: { $lt: endTime }, endTime: { $gt: startTime } }
      ]
    });

    if (conflict) {
      return res.status(400).json({ message: "Room already booked for this time" });
    }

    const booking = new Booking({ roomId, date, startTime, endTime, society });
    await booking.save();

    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: "Error creating booking" });
  }
});

// Get all bookings
router.get("/", async (req, res) => {
  const bookings = await Booking.find().populate("roomId");
  res.json(bookings);
});

module.exports = router;