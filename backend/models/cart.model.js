const pool = require('../config/db');

exports.findOrCreateByUserId = async (userId) => {
  const [rows] = await pool.query('SELECT * FROM shopping_carts WHERE user_id = ?', [userId]);
  if (rows.length) return rows[0].cart_id;
  const [result] = await pool.query('INSERT INTO shopping_carts (user_id) VALUES (?)', [userId]);
  return result.insertId;
};

exports.getItems = async (cartId) => {
  const [rows] = await pool.query(
    `SELECT ci.*, p.name AS product_name, p.price, p.image_url, p.stock_quantity
     FROM cart_items ci
     JOIN products p ON ci.product_id = p.product_id
     WHERE ci.cart_id = ?`,
    [cartId]
  );
  return rows;
};

exports.addItem = async (cartId, productId, quantity) => {
  await pool.query(
    `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
    [cartId, productId, quantity]
  );
};

// 仅当购物车项属于该用户时才更新/删除，返回 affectedRows 供上层判断越权
exports.updateItemQuantity = async (cartItemId, quantity, userId) => {
  const [result] = await pool.query(
    `UPDATE cart_items ci
     JOIN shopping_carts sc ON ci.cart_id = sc.cart_id
     SET ci.quantity = ?
     WHERE ci.cart_item_id = ? AND sc.user_id = ?`,
    [quantity, cartItemId, userId]
  );
  return result.affectedRows;
};

exports.removeItem = async (cartItemId, userId) => {
  const [result] = await pool.query(
    `DELETE ci FROM cart_items ci
     JOIN shopping_carts sc ON ci.cart_id = sc.cart_id
     WHERE ci.cart_item_id = ? AND sc.user_id = ?`,
    [cartItemId, userId]
  );
  return result.affectedRows;
};

exports.clearItems = async (cartId) => {
  await pool.query('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
};
