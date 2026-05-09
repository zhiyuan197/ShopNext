const pool = require('../config/db');

exports.findAll = async () => {
  const [rows] = await pool.query('SELECT * FROM categories ORDER BY sort_order, category_id');
  return rows;
};

exports.findTree = async () => {
  const [rows] = await pool.query('SELECT * FROM categories ORDER BY sort_order, category_id');
  const map = {};
  const roots = [];
  rows.forEach(r => { map[r.category_id] = { ...r, children: [] }; });
  rows.forEach(r => {
    if (r.parent_id && map[r.parent_id]) {
      map[r.parent_id].children.push(map[r.category_id]);
    } else if (!r.parent_id) {
      roots.push(map[r.category_id]);
    }
  });
  return roots;
};

exports.findById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM categories WHERE category_id = ?', [id]);
  return rows[0] || null;
};

exports.create = async ({ name, description, parentId, sortOrder }) => {
  const [result] = await pool.query(
    'INSERT INTO categories (name, description, parent_id, sort_order) VALUES (?, ?, ?, ?)',
    [name, description, parentId || null, sortOrder || 0]
  );
  return result.insertId;
};

exports.update = async (id, { name, description, parentId, sortOrder }) => {
  await pool.query(
    'UPDATE categories SET name = ?, description = ?, parent_id = ?, sort_order = ? WHERE category_id = ?',
    [name, description, parentId || null, sortOrder || 0, id]
  );
};

exports.remove = async (id) => {
  await pool.query('DELETE FROM categories WHERE category_id = ?', [id]);
};
