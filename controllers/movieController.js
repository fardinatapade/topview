const Movie = require("../models/Movie");

const s3 = require("../config/s3");

const {
  PutObjectCommand,
} = require("@aws-sdk/client-s3");

const fs = require("fs");


// UPLOAD MOVIE

const uploadMovie = async (req, res) => {
  try {

    const poster = req.files?.poster;

    const movie = req.files?.movie;


    // CHECK FILES

    if (!poster || !movie) {
      return res.status(400).json({
        success: false,
        message:
          "Poster or movie file is missing",
      });
    }


    // SAFE GENRE PARSING

    let genres = [];

    if (req.body.genres) {
      try {
        genres = JSON.parse(
          req.body.genres
        );
      } catch (err) {
        genres = [];
      }
    }


    // CLEAN FILE NAMES

    const cleanPosterName =
      poster.name.replace(/\s/g, "-");

    const cleanMovieName =
      movie.name.replace(/\s/g, "-");


    // UNIQUE S3 KEYS

    const posterKey = `poster-${Date.now()}-${cleanPosterName}`;

    const movieKey = `movie-${Date.now()}-${cleanMovieName}`;


    // UPLOAD POSTER TO S3

    await s3.send(
      new PutObjectCommand({
        Bucket:
          process.env.AWS_BUCKET_NAME,

        Key: posterKey,

        Body: fs.createReadStream(
          poster.tempFilePath
        ),

        ContentType:
          poster.mimetype,
      })
    );


    // UPLOAD MOVIE TO S3

    await s3.send(
      new PutObjectCommand({
        Bucket:
          process.env.AWS_BUCKET_NAME,

        Key: movieKey,

        Body: fs.createReadStream(
          movie.tempFilePath
        ),

        ContentType:
          movie.mimetype,
      })
    );


    // GENERATE S3 URLS

    const posterUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${posterKey}`;

    const movieUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${movieKey}`;


    // SAVE MOVIE IN DATABASE

    const newMovie =
      await Movie.create({
        title:
          req.body.title?.trim(),

        description:
          req.body.description?.trim(),

        year: Number(
          req.body.year
        ),

        rating: Number(
          req.body.rating
        ),

        language:
          req.body.language,

        duration:
          req.body.duration,

        director:
          req.body.director?.trim(),

        cast:
          req.body.cast?.trim(),

        releaseDate:
          req.body.releaseDate,

        genres,

        poster: posterUrl,

        movieUrl: movieUrl,
      });


    // DELETE TEMP FILES

    if (
      fs.existsSync(
        poster.tempFilePath
      )
    ) {
      fs.unlinkSync(
        poster.tempFilePath
      );
    }

    if (
      fs.existsSync(
        movie.tempFilePath
      )
    ) {
      fs.unlinkSync(
        movie.tempFilePath
      );
    }


    return res.status(201).json({
      success: true,

      message:
        "Movie uploaded successfully",

      movie: newMovie,
    });

  } catch (error) {

    console.log(
      "UPLOAD ERROR:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        error.message ||
        "Movie upload failed",
    });
  }
};


// GET ALL MOVIES

const getAllMovies = async (
  req,
  res
) => {
  try {

    const movies =
      await Movie.find().sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,

      movies,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};


// GET MOVIE BY ID

const getMovieById = async (
  req,
  res
) => {
  try {

    const movie =
      await Movie.findById(
        req.params.id
      );

    if (!movie) {
      return res.status(404).json({
        success: false,

        message:
          "Movie not found",
      });
    }

    return res.status(200).json({
      success: true,

      movie,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};


// UPDATE MOVIE

const updateMovie = async (
  req,
  res
) => {
  try {

    const movie =
      await Movie.findByIdAndUpdate(
        req.params.id,
        {
          ...req.body,

          year: req.body.year
            ? Number(
              req.body.year
            )
            : undefined,

          rating:
            req.body.rating
              ? Number(
                req.body.rating
              )
              : undefined,
        },
        {
          new: true,

          runValidators: true,
        }
      );

    if (!movie) {
      return res.status(404).json({
        success: false,

        message:
          "Movie not found",
      });
    }

    return res.status(200).json({
      success: true,

      message:
        "Movie updated successfully",

      movie,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};


// DELETE MOVIE

const deleteMovie = async (
  req,
  res
) => {
  try {

    const movie =
      await Movie.findByIdAndDelete(
        req.params.id
      );

    if (!movie) {
      return res.status(404).json({
        success: false,

        message:
          "Movie not found",
      });
    }

    return res.status(200).json({
      success: true,

      message:
        "Movie deleted successfully",
    });

  } catch (error) {

    return res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};


module.exports = {
  uploadMovie,

  getAllMovies,

  getMovieById,

  updateMovie,

  deleteMovie,
};