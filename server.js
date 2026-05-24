const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const fileUpload = require("express-fileupload");
const cron = require("node-cron");
const path = require("path");

const connectDB = require("./config/db");

const checkSubscriptions = require(
  "./utils/checkSubscriptions"
);

dotenv.config();

connectDB();

const app = express();

app.use(
  cors({
    origin: "*",
    credentials: true,
  })
);


app.use(
  express.json({
    limit: "1gb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1gb",
  })
);


app.use(
  fileUpload({
    limits: {
      fileSize:
        1024 * 1024 * 1024, // 1GB
    },

    useTempFiles: true,

    tempFileDir: "/tmp/",

    createParentPath: true,

    abortOnLimit: true,

    responseOnLimit:
      "File size limit exceeded",
  })
);


app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);



app.use(
  "/api/auth",
  require("./routes/authRoutes")
);

app.use(
  "/api/contents",
  require("./routes/movieRoutes")
);

app.use(
  "/api/contents",
  require("./routes/shortRoutes")
);

app.use(
  "/api/plans",
  require("./routes/planRoutes")
);

app.use(
  "/api/payment",
  require("./routes/paymentRoutes")
);



app.get("/", (req, res) => {
  res.send(
    "TopView Backend Running"
  );
});


cron.schedule(
  "0 * * * *",
  async () => {
    console.log(
      "Checking expired subscriptions..."
    );

    await checkSubscriptions();
  }
);


app.use(
  (err, req, res, next) => {
    console.log(err);

    res.status(500).json({
      success: false,
      message:
        "Internal Server Error",
    });
  }
);



const PORT =
  process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `Server running on port ${PORT}`
  );
});