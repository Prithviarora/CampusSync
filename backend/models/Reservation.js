const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true
    },
    userEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    status: {
      type: String,
      enum: ["confirmed", "waiting"],
      default: "confirmed"
    },
    checkedIn: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }
);

// Compound Index for performance on counting reservations
reservationSchema.index({ eventId: 1, status: 1 });

module.exports = mongoose.model("Reservation", reservationSchema);