const mongoose = require("mongoose");

const shortSchema = new mongoose.Schema(
  {
    title: String,

    description: String,

    language: String,

    duration: String,

    creator: String,

    releaseDate: String,

    rating: Number,

    categories: [String],

    thumbnail: String,

    shortUrl: String,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Short",
  shortSchema
);