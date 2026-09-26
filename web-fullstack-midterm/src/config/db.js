const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/web_fullstack_midterm";
    await mongoose.connect(uri);
    console.log("[MongoDB] Ket noi thanh cong:", uri);
  } catch (err) {
    console.error("[MongoDB] Loi ket noi:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
