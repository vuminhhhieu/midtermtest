const crypto = require("crypto");

/**
 * Sinh apiKey theo dinh dang: mern-$userId$-$email$-$randomstring$
 * randomstring la phan quyet dinh tinh hop le, moi lan dang nhap deu khac nhau.
 */
function generateApiKey(userId, email) {
  const randomString = crypto.randomBytes(20).toString("hex");
  return `mern-$${userId}$-$${email}$-$${randomString}$`;
}

/**
 * Tach apiKey thanh { userId, email, randomString }.
 * Tra ve null neu sai dinh dang.
 */
function parseApiKey(apiKey) {
  if (typeof apiKey !== "string") return null;

  const match = apiKey.match(/^mern-\$([^$]+)\$-\$([^$]+)\$-\$([^$]+)\$$/);
  if (!match) return null;

  const [, userId, email, randomString] = match;
  return { userId, email, randomString };
}

module.exports = { generateApiKey, parseApiKey };
