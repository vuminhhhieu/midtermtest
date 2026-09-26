const mongoose = require("mongoose");
const User = require("../models/User");
const { parseApiKey } = require("../utils/apiKey");

/**
 * Middleware xac thuc apiKey duoc dinh kem tren query string.
 * Vi du: /posts?apiKey=mern-$507f...$-$a@gmail.com$-$abcd$
 *
 * - Khong co apiKey            -> 401
 * - Sai dinh dang apiKey       -> 401
 * - userId trong apiKey khong hop le / khong ton tai user -> 401
 * - apiKey khong khop voi apiKey dang luu cua user (da dang xuat / da login lai) -> 401
 */
async function authApiKey(req, res, next) {
  try {
    const apiKey = req.query.apiKey;

    if (!apiKey) {
      return res.status(401).json({
        success: false,
        message: "Thieu apiKey. Vui long dang nhap de lay apiKey.",
      });
    }

    const parsed = parseApiKey(apiKey);
    if (!parsed) {
      return res.status(401).json({
        success: false,
        message: "apiKey khong dung dinh dang.",
      });
    }

    const { userId, email } = parsed;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "apiKey khong hop le.",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "apiKey khong hop le hoac da het han.",
      });
    }

    const isEmailMatch = user.email.toLowerCase() === String(email).toLowerCase();
    const isApiKeyMatch = user.apiKey === apiKey;

    if (!isEmailMatch || !isApiKeyMatch) {
      return res.status(401).json({
        success: false,
        message: "apiKey khong hop le hoac da het han. Vui long dang nhap lai.",
      });
    }

    req.userId = user._id.toString();
    req.currentUser = user;

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Xac thuc apiKey that bai.",
      error: err.message,
    });
  }
}

module.exports = authApiKey;
