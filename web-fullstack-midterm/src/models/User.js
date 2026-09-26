const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: [true, "userName la bat buoc"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "email la bat buoc"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "password la bat buoc"],
    },
    // Luu apiKey hien hanh cua user. Moi lan dang nhap se duoc sinh lai
    // => cac apiKey cu tu dong khong con hop le (chi 1 apiKey/user tai 1 thoi diem)
    apiKey: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
