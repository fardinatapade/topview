const express = require("express");
const router = express.Router();

const {
  uploadMovie,
  getAllMovies,
  getMovieById,
  updateMovie,
  deleteMovie,
} = require("../controllers/movieController");

router.post("/uploadmovie", uploadMovie);

router.get("/movies", getAllMovies);

router.get("/movie/:id", getMovieById);

router.put("/movie/:id", updateMovie);

router.delete("/movie/:id", deleteMovie);

module.exports = router;