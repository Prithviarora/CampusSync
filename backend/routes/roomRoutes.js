const express = require("express");
const router = express.Router();
const Room = require("../models/Room");

// Create room
router.post("/create", async (req, res) => {
  try {
    const room = new Room(req.body);
    await room.save();
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: "Error creating room" });
  }
});

// Get all rooms
router.get("/", async (req, res) => {
  const rooms = await Room.find();
  res.json(rooms);
});

module.exports = router;