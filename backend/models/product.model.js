const pool = require('../config/db');

exports.findAll = async ({ page = 1, pageSize = 20, categoryId, keyword, status = 'active' }) => {
  let sql = 'SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.category_id WHERE 1=1';
  const params = [];

  if (status) {
    sql += ' AND p.status = ?';
    params.push(status);
  }
  if (categoryId) {
    sql += ' AND (p.category_id = ? OR c.parent_id = ?)';
    params.push(categoryId, categoryId);
  }
  if (keyword) {
    sql += ' AND MATCH(p.name, p.description) AGAINST(? IN NATURAL LANGUAGE MODE)';
    params.push(keyword);
  }

  const [countResult] = await pool.query(`SELECT COUNT(*) AS total FROM (${sql}) t`, params);
  const total = countResult[0].total;

  sql += ' ORDER BY p.updated_at DESC LIMIT ? OFFSET ?';
  params.push(pageSize, (page - 1) * pageSize);

  const [rows] = await pool.query(sql, params);
  return { rows, total };
};

exports.findById = async (id) => {
  const [rows] = await pool.query(
    `SELECT p.*, c.name AS category_name
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.category_id
     WHERE p.product_id = ?`,
    [id]
  );
  return rows[0] || null;
};

exports.create = async ({ name, description, price, stockQuantity, categoryId, imageUrl, status }) => {
  const [result] = await pool.query(
    'INSERT INTO products (name, description, price, stock_quantity, category_id, image_url, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [name, description, price, stockQuantity, categoryId, imageUrl || null, status || 'active']
  );
  return result.insertId;
};

exports.update = async (id, { name, description, price, stockQuantity, categoryId, imageUrl, status }) => {
  await pool.query(
    `UPDATE products
     SET name = ?, description = ?, price = ?, stock_quantity = ?, category_id = ?, image_url = ?, status = ?
     WHERE product_id = ?`,
    [name, description, price, stockQuantity, categoryId, imageUrl || null, status, id]
  );
};

exports.remove = async (id) => {
  await pool.query('DELETE FROM products WHERE product_id = ?', [id]);
};

exports.decrementStock = async (conn, id, quantity) => {
  const [result] = await conn.query(
    'UPDATE products SET stock_quantity = stock_quantity - ? WHERE product_id = ? AND stock_quantity >= ?',
    [quantity, id, quantity]
  );
  return result.affectedRows > 0;
};
