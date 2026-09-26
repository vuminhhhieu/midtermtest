const express = require("express");
const userRoutes = require("./routes/userRoutes");
const postRoutes = require("./routes/postRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ success: true, message: "Web Fullstack Midterm API dang chay." });
});

app.use("/users", userRoutes);
app.use("/posts", postRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
