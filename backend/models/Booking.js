const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room" },
  date: String,        // e.g. "2026-05-10"
  startTime: String,   // e.g. "10:00"
  endTime: String,     // e.g. "12:00"
  society: String
});

module.exports = mongoose.model("Booking", bookingSchema);