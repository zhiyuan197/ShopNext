const pool = require('../config/db');

exports.findByUser = async (userId) => {
  const [rows] = await pool.query(
    'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
    [userId]
  );
  return rows;
};

exports.findById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM addresses WHERE address_id = ?', [id]);
  return rows[0] || null;
};

exports.create = async ({ userId, receiverName, phone, province, city, district, detail, isDefault }) => {
  if (isDefault) {
    await pool.query('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [userId]);
  }
  const [result] = await pool.query(
    `INSERT INTO addresses (user_id, receiver_name, phone, province, city, district, detail, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, receiverName, phone, province, city, district, detail, isDefault || false]
  );
  return result.insertId;
};

exports.update = async (id, { receiverName, phone, province, city, district, detail, isDefault, userId }) => {
  if (isDefault) {
    await pool.query('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [userId]);
  }
  await pool.query(
    `UPDATE addresses
     SET receiver_name = ?, phone = ?, province = ?, city = ?, district = ?, detail = ?, is_default = ?
     WHERE address_id = ?`,
    [receiverName, phone, province, city, district, detail, isDefault || false, id]
  );
};

exports.remove = async (id) => {
  await pool.query('DELETE FROM addresses WHERE address_id = ?', [id]);
};
