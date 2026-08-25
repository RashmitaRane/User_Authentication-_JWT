require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

require("./database");

const authRoutes = require("./routes/authRoutes");

const app = express();

const PORT = process.env.PORT || 5000;


// Security
app.use(helmet());


// CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true
  })
);


// JSON
app.use(express.json());

app.use(
  express.urlencoded({
    extended: true
  })
);


// Cookies
app.use(cookieParser());


// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: "Too many authentication attempts. Try again later."
  },
  standardHeaders: true,
  legacyHeaders: false
});


// Home
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Secure Authentication API is running"
  });
});


// Authentication routes
app.use(
  "/api/auth",
  authLimiter,
  authRoutes
);


// Error handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});


// Start
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});