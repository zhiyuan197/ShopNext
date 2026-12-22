const pool = require('../config/db');
const productModel = require('./product.model');

exports.create = async ({ userId, receiverName, receiverPhone, shippingAddress, paymentMethod, items }) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 先逐项校验商品、原子扣库存，并按数据库价格计算总价（不信任前端价格）
    let totalAmount = 0;
    const lines = [];
    for (const item of items) {
      const [productRows] = await conn.query(
        'SELECT product_id, price, stock_quantity, name FROM products WHERE product_id = ?',
        [item.productId]
      );
      if (!productRows.length) {
        await conn.rollback();
        return { success: false, message: `商品ID ${item.productId} 不存在` };
      }
      const product = productRows[0];

      // 原子扣减：库存不足时 affectedRows=0，并发下单不会超卖
      const deducted = await productModel.decrementStock(conn, item.productId, item.quantity);
      if (!deducted) {
        await conn.rollback();
        return { success: false, message: `商品「${product.name}」库存不足，当前库存 ${product.stock_quantity}` };
      }

      totalAmount += Number(product.price) * item.quantity;
      lines.push({ productId: item.productId, quantity: item.quantity, unitPrice: product.price });
    }
    totalAmount = Math.round(totalAmount * 100) / 100;

    // 生成订单号
    const orderNo = 'ORD' + Date.now() + Math.random().toString(36).substring(2, 8).toUpperCase();

    const [orderResult] = await conn.query(
      `INSERT INTO orders (user_id, order_no, total_amount, receiver_name, receiver_phone, shipping_address, payment_method)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, orderNo, totalAmount, receiverName, receiverPhone, shippingAddress, paymentMethod]
    );
    const orderId = orderResult.insertId;

    for (const line of lines) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [orderId, line.productId, line.quantity, line.unitPrice]
      );
    }

    // 清空购物车
    await conn.query(
      'DELETE ci FROM cart_items ci JOIN shopping_carts sc ON ci.cart_id = sc.cart_id WHERE sc.user_id = ?',
      [userId]
    );

    await conn.commit();
    return { success: true, orderId, orderNo, totalAmount };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

exports.findByUser = async (userId, { page = 1, pageSize = 20, status } = {}) => {
  let sql = 'SELECT * FROM orders WHERE user_id = ?';
  const params = [userId];

  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  }

  const [countResult] = await pool.query(`SELECT COUNT(*) AS total FROM (${sql}) t`, params);
  const total = countResult[0].total;

  sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(pageSize, (page - 1) * pageSize);

  const [rows] = await pool.query(sql, params);
  return { rows, total };
};

exports.findAll = async ({ page = 1, pageSize = 20, status } = {}) => {
  let sql = 'SELECT o.*, u.username FROM orders o JOIN users u ON o.user_id = u.user_id WHERE 1=1';
  const params = [];

  if (status) {
    sql += ' AND o.status = ?';
    params.push(status);
  }

  const [countResult] = await pool.query(`SELECT COUNT(*) AS total FROM (${sql}) t`, params);
  const total = countResult[0].total;

  sql += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
  params.push(pageSize, (page - 1) * pageSize);

  const [rows] = await pool.query(sql, params);
  return { rows, total };
};

exports.findById = async (orderId) => {
  const [orderRows] = await pool.query('SELECT * FROM orders WHERE order_id = ?', [orderId]);
  if (!orderRows.length) return null;

  const [itemRows] = await pool.query(
    `SELECT oi.*, p.name AS product_name, p.image_url
     FROM order_items oi
     JOIN products p ON oi.product_id = p.product_id
     WHERE oi.order_id = ?`,
    [orderId]
  );

  return { ...orderRows[0], items: itemRows };
};

exports.updateStatus = async (orderId, status) => {
  await pool.query('UPDATE orders SET status = ? WHERE order_id = ?', [status, orderId]);
};
