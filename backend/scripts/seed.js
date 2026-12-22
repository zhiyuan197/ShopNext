const bcrypt = require('bcryptjs');
const pool = require('../config/db');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

async function seed() {
  const conn = await pool.getConnection();
  try {
    console.log('开始初始化种子数据...');

    // 1. 创建管理员（密码优先取环境变量 ADMIN_PASSWORD）
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    if (!process.env.ADMIN_PASSWORD) {
      console.warn('警告: 未设置 ADMIN_PASSWORD，管理员将使用默认弱口令 admin123，请勿用于生产环境，部署后立即修改！');
    }
    const adminHash = await bcrypt.hash(adminPassword, 10);
    const [existing] = await conn.query('SELECT user_id FROM users WHERE username = ?', ['admin']);
    if (!existing.length) {
      await conn.query(
        'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
        ['admin', 'admin@ecommerce.com', adminHash, 'admin']
      );
      console.log(process.env.ADMIN_PASSWORD ? '管理员账号创建成功: admin（密码取自 ADMIN_PASSWORD）' : '管理员账号创建成功: admin / admin123（默认口令，请立即修改）');
    }

    // 2. 创建测试用户（密码优先取环境变量 TEST_USER_PASSWORD）
    const testUserPassword = process.env.TEST_USER_PASSWORD || 'user123';
    if (!process.env.TEST_USER_PASSWORD) {
      console.warn('警告: 未设置 TEST_USER_PASSWORD，测试用户将使用默认弱口令 user123，请勿用于生产环境！');
    }
    const userHash = await bcrypt.hash(testUserPassword, 10);
    const [existingUser] = await conn.query('SELECT user_id FROM users WHERE username = ?', ['testuser']);
    if (!existingUser.length) {
      const [userResult] = await conn.query(
        'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
        ['testuser', 'user@ecommerce.com', userHash, 'customer']
      );
      const userId = userResult.insertId;
      await conn.query('INSERT INTO shopping_carts (user_id) VALUES (?)', [userId]);
      console.log(process.env.TEST_USER_PASSWORD ? '测试用户创建成功: testuser（密码取自 TEST_USER_PASSWORD）' : '测试用户创建成功: testuser / user123（默认口令）');
    }

    // 3. 创建分类
    const [catExist] = await conn.query('SELECT COUNT(*) AS cnt FROM categories');
    if (catExist[0].cnt === 0) {
      const categories = [
        { name: '电子产品', description: '手机、电脑、数码配件等', parentId: null, sort: 1 },
        { name: '手机通讯', description: '智能手机及配件', parentId: null, sort: 2 },
        { name: '电脑办公', description: '笔记本、台式机及办公设备', parentId: null, sort: 3 },
        { name: '服装鞋帽', description: '男装、女装、童装、鞋类', parentId: null, sort: 4 },
        { name: '男装', description: '男士服装', parentId: 4, sort: 1 },
        { name: '女装', description: '女士服装', parentId: 4, sort: 2 },
        { name: '图书音像', description: '图书、电子书、音乐', parentId: null, sort: 5 },
        { name: '食品生鲜', description: '零食、水果、生鲜食材', parentId: null, sort: 6 },
        { name: '家用电器', description: '冰箱、洗衣机、空调等', parentId: null, sort: 7 },
        { name: '家具家居', description: '沙发、床、餐桌等', parentId: null, sort: 8 },
      ];
      for (const c of categories) {
        await conn.query(
          'INSERT INTO categories (name, description, parent_id, sort_order) VALUES (?, ?, ?, ?)',
          [c.name, c.description, c.parentId, c.sort]
        );
      }
      console.log('商品分类创建成功');
    }

    // 4. 创建商品
    const [prodExist] = await conn.query('SELECT COUNT(*) AS cnt FROM products');
    if (prodExist[0].cnt === 0) {
      const products = [
        { name: 'iPhone 15 Pro Max', desc: 'Apple 旗舰手机，A17 Pro芯片，钛金属设计', price: 9999.00, stock: 100, catId: 2, img: null },
        { name: '华为 Mate 60 Pro', desc: '麒麟9000S芯片，卫星通话功能', price: 6999.00, stock: 80, catId: 2, img: null },
        { name: '小米14 Ultra', desc: '骁龙8 Gen3，徕卡光学镜头', price: 5999.00, stock: 120, catId: 2, img: null },
        { name: 'MacBook Pro 14英寸', desc: 'M3 Pro芯片，Liquid Retina XDR显示屏', price: 12999.00, stock: 50, catId: 3, img: null },
        { name: 'ThinkPad X1 Carbon', desc: '商务旗舰笔记本，轻薄便携', price: 8999.00, stock: 60, catId: 3, img: null },
        { name: '男士纯棉T恤', desc: '100%新疆长绒棉，圆领短袖', price: 79.00, stock: 500, catId: 5, img: null },
        { name: '女士连衣裙', desc: '法式复古碎花连衣裙，春夏新款', price: 199.00, stock: 300, catId: 6, img: null },
        { name: '深入理解计算机系统', desc: 'CSAPP经典教材，程序员必读', price: 139.00, stock: 200, catId: 7, img: null },
        { name: '良品铺子坚果大礼包', desc: '年货礼盒，10袋装', price: 99.00, stock: 1000, catId: 8, img: null },
        { name: '海尔冰箱 500L', desc: '风冷无霜，一级能效，智能控温', price: 3999.00, stock: 30, catId: 9, img: null },
        { name: '简约布艺沙发', desc: '三人位，科技布面料，高回弹海绵', price: 2599.00, stock: 15, catId: 10, img: null },
        { name: 'Sony WH-1000XM5', desc: '头戴式无线降噪耳机，30小时续航', price: 2299.00, stock: 90, catId: 1, img: null },
      ];
      for (const p of products) {
        await conn.query(
          `INSERT INTO products (name, description, price, stock_quantity, category_id, image_url)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [p.name, p.desc, p.price, p.stock, p.catId, p.img]
        );
      }
      console.log('测试商品创建成功');
    }

    console.log('种子数据初始化完成！');
  } catch (err) {
    console.error('种子数据初始化失败:', err.message);
  } finally {
    conn.release();
    await pool.end();
  }
}

seed();
