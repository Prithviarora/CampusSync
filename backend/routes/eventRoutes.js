const express = require("express");
const router = express.Router();
const Event = require("../models/Event");
const { authMiddleware, adminMiddleware } = require("../middleware/authMiddleware");

// Create event
router.post("/create", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { location, date } = req.body;
    if (location && date) {
      const conflict = await Event.findOne({
        $and: [
          { location: location },
          { date: date }
        ]
      });
      if (conflict) {
        return res.status(400).json({ message: "Place already booked for that day" });
      }
    }

    // Initialize with default tags via array operator when created
    const event = new Event({
      ...req.body,
      $push: { "metadata.tags": "new" }
    });
    // Actually, $push is an update operator. For new docs, we just set the array.
    event.metadata = { editCount: 0, tags: ["new"] };

    await event.save();
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: "Error creating event" });
  }
});

// Get all events (public/student view)
router.get("/", authMiddleware, async (req, res) => {
  const events = await Event.find().populate("roomId");
  res.json(events);
});

// Update event
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { location, date } = req.body;
    if (location && date) {
      const conflict = await Event.findOne({
        $and: [
          { location: location },
          { date: date },
          { _id: { $ne: req.params.id } }
        ]
      });
      if (conflict) {
        return res.status(400).json({ message: "Place already booked for that day" });
      }
    }

    // Sanitize req.body so we don't conflict with $inc and $push
    const updateData = { ...req.body };
    delete updateData._id;
    delete updateData.metadata;
    delete updateData.__v;

    // Use specific update operators
    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      {
        $set: updateData,
        $inc: { "metadata.editCount": 1 },
        $push: { "metadata.tags": "edited" }
      },
      { new: true }
    );
    res.json(updatedEvent);
  } catch (err) {
    res.status(500).json({ message: "Error updating event" });
  }
});

// Delete event
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: "Event deleted" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed" });
  }
});

module.exports = router;