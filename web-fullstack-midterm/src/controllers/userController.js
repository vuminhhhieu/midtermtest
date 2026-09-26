const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { generateApiKey } = require("../utils/apiKey");

// POST /users/register
// body: { userName, email, password }
async function register(req, res) {
  try {
    const { userName, email, password } = req.body;

    // Kiem tra du lieu bat buoc
    const missing = [];
    if (!userName) missing.push("userName");
    if (!email) missing.push("email");
    if (!password) missing.push("password");

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Thieu truong bat buoc: ${missing.join(", ")}`,
      });
    }

    // Kiem tra email da ton tai chua (duy nhat)
    const existedUser = await User.findOne({ email: email.toLowerCase() });
    if (existedUser) {
      return res.status(409).json({
        success: false,
        message: "Email da duoc su dung.",
      });
    }

    // Ma hoa password truoc khi luu
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      userName,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    return res.status(201).json({
      success: true,
      message: "Dang ky thanh cong.",
      data: {
        _id: newUser._id,
        userName: newUser.userName,
        email: newUser.email,
      },
    });
  } catch (err) {
    // Truong hop duplicate key do race-condition o tang DB (unique index)
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email da duoc su dung.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Dang ky that bai.",
      error: err.message,
    });
  }
}

// POST /users/login
// body: { email, password }
async function login(req, res) {
  try {
    const { email, password } = req.body;

    const missing = [];
    if (!email) missing.push("email");
    if (!password) missing.push("password");

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Thieu truong bat buoc: ${missing.join(", ")}`,
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Email hoac password khong chinh xac.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Email hoac password khong chinh xac.",
      });
    }

    // Sinh apiKey moi, ghi de len apiKey cu (moi user chi co 1 apiKey hop le)
    const apiKey = generateApiKey(user._id.toString(), user.email);
    user.apiKey = apiKey;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Dang nhap thanh cong.",
      data: {
        userId: user._id,
        email: user.email,
        apiKey,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Dang nhap that bai.",
      error: err.message,
    });
  }
}

module.exports = { register, login };
