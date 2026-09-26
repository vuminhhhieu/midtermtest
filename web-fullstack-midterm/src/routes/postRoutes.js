const express = require("express");
const authApiKey = require("../middleware/auth");
const { createPost, updatePost } = require("../controllers/postController");

const router = express.Router();

router.post("/", authApiKey, createPost);
router.put("/:id", authApiKey, updatePost);

module.exports = router;
