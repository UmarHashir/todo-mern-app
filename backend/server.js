require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const todoRoutes = require("./routes/todoRoutes");

const app = express();

// Allowed browser origins: the live frontend, local dev, plus any extra
// comma-separated origins supplied via CLIENT_URLS.
const allowedOrigins = [
  "https://todo-mern-app-theta.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.CLIENT_URLS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
];

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser clients (no Origin header) and listed origins.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend is running...");
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/todos", todoRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Central JSON error handler (also maps Mongoose validation errors to 400).
app.use((error, req, res, next) => {
  if (error.name === "ValidationError") {
    const message = Object.values(error.errors)
      .map((err) => err.message)
      .join("; ");
    return res.status(400).json({ message });
  }

  console.error(error);
  res.status(500).json({ message: "Server error" });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
