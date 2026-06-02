require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const todoRoutes = require("./routes/todoRoutes");

const app = express();

app.use(
  cors({
    origin:
      "https://todo-mern-app-theta.vercel.app/",
  })
);

app.use(express.json());

connectDB();

app.get("/", (req, res) => {
  res.send("Backend is running...");
});

app.use("/todos", todoRoutes);

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});