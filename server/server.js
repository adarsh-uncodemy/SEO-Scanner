require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");
const rateLimit = require("express-rate-limit");

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());
app.use("/api", rateLimit({ windowMs: 60 * 1000, max: 60 }));

app.get("/api/health", (_, res) => res.json({ ok: true }));
app.use("/api/scans", require("./routes/scans"));

const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/seoscanner")
  .then(() => app.listen(PORT, () => console.log(`API running on :${PORT}`)))
  .catch((e) => {
    console.error("MongoDB connection failed:", e.message);
    process.exit(1);
  });
