const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  name: String,
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room" },
  date: String,
  startTime: String,
  endTime: String,
  capacity: Number,
  organizer: String,
  location: String,
  metadata: {
    editCount: { type: Number, default: 0 },
    tags: [String]
  }
});

module.exports = mongoose.model("Event", eventSchema);