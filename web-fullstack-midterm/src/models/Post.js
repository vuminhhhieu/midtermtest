const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: [true, "userId la bat buoc"],
    },
    content: {
      type: String,
      required: [true, "content la bat buoc"],
    },
    createdAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    // Da tu quan ly createdAt/updatedAt thu cong theo yeu cau de bai
    // nen khong dung timestamps tu dong cua mongoose de tranh trung lap.
    timestamps: false,
  }
);

module.exports = mongoose.model("Post", postSchema);
