const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    year: Number,
    rating: Number,
    language: String,
    duration: String,
    director: String,
    cast: String,
    releaseDate: String,

    genres: [String],

    poster: String,
    movieUrl: String,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Movie", movieSchema);