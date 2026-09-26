function notFound(req, res, next) {
  res.status(404).json({ success: false, message: "Khong tim thay endpoint." });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(err);
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Loi he thong.",
  });
}

module.exports = { notFound, errorHandler };
