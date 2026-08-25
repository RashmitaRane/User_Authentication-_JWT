const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const db = require("../database");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();


// ==========================================
// REGISTER
// ==========================================

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    db.get(
      "SELECT id FROM users WHERE email = ?",
      [normalizedEmail],
      async (err, existingUser) => {

        if (err) {
          console.error(err);

          return res.status(500).json({
            success: false,
            message: "Database error"
          });
        }

        if (existingUser) {
          return res.status(409).json({
            success: false,
            message: "An account with this email already exists"
          });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        db.run(
          `INSERT INTO users (name, email, password)
           VALUES (?, ?, ?)`,
          [
            name.trim(),
            normalizedEmail,
            hashedPassword
          ],
          function (err) {

            if (err) {
              console.error(err);

              return res.status(500).json({
                success: false,
                message: "Unable to create account"
              });
            }

            return res.status(201).json({
              success: true,
              message: "Account created successfully"
            });
          }
        );
      }
    );

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});


// ==========================================
// LOGIN
// ==========================================

router.post("/login", (req, res) => {

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required"
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  db.get(
    `SELECT id, name, email, password
     FROM users
     WHERE email = ?`,
    [normalizedEmail],
    async (err, user) => {

      if (err) {
        console.error(err);

        return res.status(500).json({
          success: false,
          message: "Database error"
        });
      }

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password"
        });
      }

      const passwordMatch = await bcrypt.compare(
        password,
        user.password
      );

      if (!passwordMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password"
        });
      }

      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          name: user.name
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "1h"
        }
      );

      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite:
          process.env.NODE_ENV === "production"
            ? "none"
            : "lax",
        maxAge: 60 * 60 * 1000
      });

      return res.json({
        success: true,
        message: "Login successful"
      });
    }
  );
});


// ==========================================
// GET CURRENT USER - PROTECTED
// ==========================================

router.get(
  "/me",
  authenticateToken,
  (req, res) => {

    db.get(
      `SELECT id, name, email, created_at
       FROM users
       WHERE id = ?`,
      [req.user.id],
      (err, user) => {

        if (err) {
          return res.status(500).json({
            success: false,
            message: "Database error"
          });
        }

        if (!user) {
          return res.status(404).json({
            success: false,
            message: "User not found"
          });
        }

        res.json({
          success: true,
          user
        });
      }
    );
  }
);


// ==========================================
// LOGOUT
// ==========================================

router.post("/logout", (req, res) => {

  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite:
      process.env.NODE_ENV === "production"
        ? "none"
        : "lax"
  });

  res.json({
    success: true,
    message: "Logged out successfully"
  });
});


module.exports = router;