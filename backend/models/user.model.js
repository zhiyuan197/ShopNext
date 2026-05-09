const pool = require('../config/db');

exports.findByUsername = async (username) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
  return rows[0] || null;
};

exports.findByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0] || null;
};

exports.findById = async (id) => {
  const [rows] = await pool.query(
    'SELECT user_id, username, email, phone, avatar_url, role, status, created_at FROM users WHERE user_id = ?',
    [id]
  );
  return rows[0] || null;
};

exports.create = async ({ username, email, passwordHash, role = 'customer' }) => {
  const [result] = await pool.query(
    'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [username, email, passwordHash, role]
  );
  return result.insertId;
};

exports.updateProfile = async (id, { phone, avatarUrl }) => {
  await pool.query('UPDATE users SET phone = ?, avatar_url = ? WHERE user_id = ?', [phone, avatarUrl, id]);
};
