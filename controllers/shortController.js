const Short = require("../models/Short");

const s3 = require("../config/s3");

const {
  PutObjectCommand,
} = require("@aws-sdk/client-s3");

const fs = require("fs");




const uploadShort = async (
  req,
  res
) => {
  try {

    const thumbnail =
      req.files?.thumbnail;

    const short =
      req.files?.short;


    

    if (!thumbnail || !short) {
      return res.status(400).json({
        success: false,

        message:
          "Thumbnail or short video is missing",
      });
    }


    

    let categories = [];

    if (req.body.categories) {
      try {
        categories = JSON.parse(
          req.body.categories
        );
      } catch (err) {
        categories = [];
      }
    }


    

    const cleanThumbnailName =
      thumbnail.name.replace(
        /\s/g,
        "-"
      );

    const cleanShortName =
      short.name.replace(
        /\s/g,
        "-"
      );


    

    const thumbnailKey = `thumbnail-${Date.now()}-${cleanThumbnailName}`;

    const shortKey = `short-${Date.now()}-${cleanShortName}`;


    

    await s3.send(
      new PutObjectCommand({
        Bucket:
          process.env.AWS_BUCKET_NAME,

        Key: thumbnailKey,

        Body: fs.createReadStream(
          thumbnail.tempFilePath
        ),

        ContentType:
          thumbnail.mimetype,
      })
    );


    

    await s3.send(
      new PutObjectCommand({
        Bucket:
          process.env.AWS_BUCKET_NAME,

        Key: shortKey,

        Body: fs.createReadStream(
          short.tempFilePath
        ),

        ContentType:
          short.mimetype,
      })
    );


    

    const thumbnailUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${thumbnailKey}`;

    const shortUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${shortKey}`;


    

    const newShort =
      await Short.create({
        title:
          req.body.title?.trim(),

        description:
          req.body.description?.trim(),

        language:
          req.body.language,

        duration:
          req.body.duration,

        creator:
          req.body.creator?.trim(),

        releaseDate:
          req.body.releaseDate,

        rating: Number(
          req.body.rating
        ),

        categories,

        thumbnail:
          thumbnailUrl,

        shortUrl,
      });


    

    if (
      fs.existsSync(
        thumbnail.tempFilePath
      )
    ) {
      fs.unlinkSync(
        thumbnail.tempFilePath
      );
    }

    if (
      fs.existsSync(
        short.tempFilePath
      )
    ) {
      fs.unlinkSync(
        short.tempFilePath
      );
    }


    return res.status(201).json({
      success: true,

      message:
        "Short uploaded successfully",

      short: newShort,
    });

  } catch (error) {

    console.log(
      "SHORT UPLOAD ERROR:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        error.message ||
        "Short upload failed",
    });
  }
};




const getAllShorts = async (
  req,
  res
) => {
  try {

    const shorts =
      await Short.find().sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,

      shorts,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};




const getShortById = async (
  req,
  res
) => {
  try {

    const short =
      await Short.findById(
        req.params.id
      );

    if (!short) {
      return res.status(404).json({
        success: false,

        message:
          "Short not found",
      });
    }

    return res.status(200).json({
      success: true,

      short,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};

const updateShort = async (
  req,
  res
) => {
  try {

    const updatedShort =
      await Short.findByIdAndUpdate(
        req.params.id,
        {
          title: req.body.title,
          description:
            req.body.description,
          rating: req.body.rating,
          language:
            req.body.language,
          duration:
            req.body.duration,
          creator:
            req.body.creator,
          releaseDate:
            req.body.releaseDate,
        },
        {
          new: true,
        }
      );

    if (!updatedShort) {
      return res.status(404).json({
        success: false,
        message: "Short not found",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Short updated successfully",
      short: updatedShort,
    });

  } catch (error) {

    console.log(
      "UPDATE SHORT ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to update short",
    });
  }
};




const deleteShort = async (
  req,
  res
) => {
  try {

    const short =
      await Short.findByIdAndDelete(
        req.params.id
      );

    if (!short) {
      return res.status(404).json({
        success: false,

        message:
          "Short not found",
      });
    }

    return res.status(200).json({
      success: true,

      message:
        "Short deleted successfully",
    });

  } catch (error) {

    return res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};


module.exports = {
  uploadShort,
  getAllShorts,
  getShortById,
  deleteShort,
  updateShort,
};