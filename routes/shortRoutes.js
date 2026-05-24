const express = require("express");

const router = express.Router();

const {
  uploadShort,
  getAllShorts,
  getShortById,
  deleteShort,
  updateShort,
} = require("../controllers/shortController");

router.post(
  "/uploadshort",
  uploadShort
);

router.get(
  "/shorts",
  getAllShorts
);

router.get(
  "/short/:id",
  getShortById
);

router.put(
  "/short/:id",
  updateShort
);

router.delete(
  "/short/:id",
  deleteShort
);

module.exports = router;