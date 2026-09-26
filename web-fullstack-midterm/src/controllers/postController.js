const mongoose = require("mongoose");
const Post = require("../models/Post");

// POST /posts?apiKey=...
// body: { userId, content }
// req.userId da duoc middleware authApiKey gan san (nguoi dang dang nhap)
async function createPost(req, res) {
  try {
    const { userId, content } = req.body;

    const missing = [];
    if (!userId) missing.push("userId");
    if (!content) missing.push("content");

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Thieu truong bat buoc: ${missing.join(", ")}`,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "userId khong hop le.",
      });
    }

    // userId trong body phai trung voi nguoi dang dang nhap (xac thuc qua apiKey)
    if (userId !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "Khong the tao bai post thay cho nguoi dung khac.",
      });
    }

    const now = new Date();
    const newPost = await Post.create({
      userId,
      content,
      createdAt: now,
      updatedAt: now,
    });

    return res.status(201).json({
      success: true,
      message: "Tao bai post thanh cong.",
      data: newPost,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Tao bai post that bai.",
      error: err.message,
    });
  }
}

// PUT /posts/:id?apiKey=...
// body: { content }
async function updatePost(req, res) {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "id bai post khong hop le.",
      });
    }

    if (!content) {
      return res.status(400).json({
        success: false,
        message: "Thieu truong bat buoc: content",
      });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Bai post khong ton tai.",
      });
    }

    // Chi chu bai post (nguoi da tao) moi duoc phep cap nhat
    if (post.userId !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "Ban khong co quyen cap nhat bai post nay.",
      });
    }

    post.content = content;
    post.updatedAt = new Date();
    await post.save();

    return res.status(200).json({
      success: true,
      message: "Cap nhat bai post thanh cong.",
      data: post,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Cap nhat bai post that bai.",
      error: err.message,
    });
  }
}

module.exports = { createPost, updatePost };
