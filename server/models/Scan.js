const mongoose = require("mongoose");

const checkSchema = new mongoose.Schema(
  {
    category: String,
    title: String,
    status: { type: String, enum: ["pass", "warn", "fail"] },
    detail: String,
  },
  { _id: false },
);

const scanSchema = new mongoose.Schema({
  url: { type: String, required: true },
  finalUrl: String,
  score: Number,
  statusCode: Number,
  loadTimeMs: Number,
  meta: {
    title: String,
    description: String,
    canonical: String,
    lang: String,
    robots: String,
    ogTitle: String,
    ogImage: String,
    wordCount: Number,
  },
  headings: {
    h1: Number,
    h2: Number,
    h3: Number,
    h4: Number,
    h5: Number,
    h6: Number,
    list: [{ level: Number, text: String, _id: false }],
  },
  links: { total: Number, internal: Number, external: Number, empty: Number },
  images: { total: Number, missingAlt: Number },
  checks: [checkSchema],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Scan", scanSchema);
