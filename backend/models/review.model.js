const pool = require('../config/db');

exports.create = async ({ userId, productId, rating, content }) => {
  const [result] = await pool.query(
    'INSERT INTO reviews (user_id, product_id, rating, content) VALUES (?, ?, ?, ?)',
    [userId, productId, rating, content || null]
  );
  return result.insertId;
};

exports.findByProduct = async (productId, { page = 1, pageSize = 20 } = {}) => {
  const [countResult] = await pool.query(
    'SELECT COUNT(*) AS total FROM reviews WHERE product_id = ?',
    [productId]
  );
  const total = countResult[0].total;

  const [rows] = await pool.query(
    `SELECT r.*, u.username, u.avatar_url
     FROM reviews r
     JOIN users u ON r.user_id = u.user_id
     WHERE r.product_id = ?
     ORDER BY r.created_at DESC
     LIMIT ? OFFSET ?`,
    [productId, pageSize, (page - 1) * pageSize]
  );
  return { rows, total };
};

exports.getAvgRating = async (productId) => {
  const [rows] = await pool.query(
    'SELECT AVG(rating) AS avg_rating, COUNT(*) AS count FROM reviews WHERE product_id = ?',
    [productId]
  );
  return rows[0];
};
