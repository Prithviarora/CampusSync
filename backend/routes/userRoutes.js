const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_SECRET = "SUPER_SECRET_JWT_KEY"; // Matches authMiddleware

// Create user
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, adminSecret } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    if (role === "admin" && adminSecret !== "SECRET_SOCIETY_KEY") {
      return res.status(403).json({ message: "Invalid Admin Secret Key" });
    }

    // 👉 convert to lowercase once
    const emailLower = email.toLowerCase();

    // 👉 domain check using lowercase
    const allowedDomain = "@uni.edu";
    if (!emailLower.endsWith(allowedDomain)) {
      return res.status(400).json({ message: "Use university email only" });
    }

    // 👉 duplicate check using lowercase
    const existing = await User.findOne({ email: emailLower });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 👉 save lowercase email
    const user = new User({ 
      name, 
      email: emailLower, 
      password: hashedPassword,
      role: role === "admin" ? "admin" : "student" 
    });
    await user.save();

    // Create token
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: "24h" });

    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});
// Login user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const emailLower = email.toLowerCase();
    const user = await User.findOne({ email: emailLower });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Create token
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: "24h" });

    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;