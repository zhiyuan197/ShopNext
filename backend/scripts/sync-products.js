const pool = require('../config/db');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const images = {
  phone: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80',
  laptop: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
  headphones: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
  camera: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
  keyboard: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
  desk: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=900&q=80',
  shirt: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
  jacket: 'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=900&q=80',
  dress: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80',
  book: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=900&q=80',
  books: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
  coffeeBook: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80',
  food: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
  nuts: 'https://images.unsplash.com/photo-1524593166156-312f362cada0?auto=format&fit=crop&w=900&q=80',
  fruit: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=900&q=80',
  fridge: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=900&q=80',
  appliance: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80',
  sofa: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',
  chair: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?auto=format&fit=crop&w=900&q=80',
};

const products = [
  { name: 'iPhone 15 Pro Max', desc: 'Apple 旗舰手机，A17 Pro芯片，钛金属设计', price: 9999.00, stock: 100, category: '手机通讯', img: images.phone },
  { name: '华为 Mate 60 Pro', desc: '旗舰影像与卫星通信能力，适合高强度移动办公', price: 6999.00, stock: 80, category: '手机通讯', img: images.phone },
  { name: '小米14 Ultra', desc: '高性能处理器与专业影像系统，适合摄影爱好者', price: 5999.00, stock: 120, category: '手机通讯', img: images.phone },
  { name: 'OPPO Find X7', desc: '轻薄机身与长续航，日常使用顺滑稳定', price: 4999.00, stock: 95, category: '手机通讯', img: images.phone },
  { name: 'vivo X100 Pro', desc: '人像影像表现突出，屏幕显示细腻', price: 5499.00, stock: 88, category: '手机通讯', img: images.phone },
  { name: '三星 Galaxy S24', desc: '高亮屏幕与精致做工，适合商务和旅行', price: 6299.00, stock: 66, category: '手机通讯', img: images.phone },

  { name: 'MacBook Pro 14英寸', desc: 'M3 Pro芯片，Liquid Retina XDR显示屏', price: 12999.00, stock: 50, category: '电脑办公', img: images.laptop },
  { name: 'ThinkPad X1 Carbon', desc: '商务旗舰笔记本，轻薄便携', price: 8999.00, stock: 60, category: '电脑办公', img: images.laptop },
  { name: 'Dell XPS 13 Plus', desc: '高分辨率屏幕与紧凑机身，适合移动办公', price: 9999.00, stock: 42, category: '电脑办公', img: images.laptop },
  { name: '罗技 MX Keys 键盘', desc: '低噪键入体验，多设备切换效率更高', price: 699.00, stock: 180, category: '电脑办公', img: images.keyboard },
  { name: '明基 ScreenBar Halo', desc: '桌面屏幕挂灯，提供舒适办公照明', price: 1199.00, stock: 74, category: '电脑办公', img: images.desk },
  { name: 'AOC 27英寸 4K显示器', desc: '细腻显示与广色域，适合办公和设计', price: 1899.00, stock: 55, category: '电脑办公', img: images.desk },

  { name: 'Sony WH-1000XM5', desc: '头戴式无线降噪耳机，30小时续航', price: 2299.00, stock: 90, category: '电子产品', img: images.headphones },
  { name: 'Bose QuietComfort Ultra', desc: '沉浸式降噪与舒适佩戴，适合通勤旅行', price: 2899.00, stock: 58, category: '电子产品', img: images.headphones },
  { name: '佳能 EOS R50 套机', desc: '轻量微单相机，适合旅行记录与视频创作', price: 5299.00, stock: 36, category: '电子产品', img: images.camera },
  { name: '大疆 Osmo Pocket 3', desc: '便携云台相机，画面稳定且适合短视频', price: 3499.00, stock: 64, category: '电子产品', img: images.camera },
  { name: 'Kindle Paperwhite', desc: '电子墨水屏阅读器，防水且续航持久', price: 1099.00, stock: 110, category: '电子产品', img: images.book },

  { name: '男士纯棉T恤', desc: '100%新疆长绒棉，圆领短袖', price: 79.00, stock: 500, category: '男装', img: images.shirt },
  { name: '男士牛津纺衬衫', desc: '挺括版型，适合通勤与休闲场景', price: 169.00, stock: 240, category: '男装', img: images.shirt },
  { name: '轻量防风夹克', desc: '防泼水面料，春秋通勤轻便耐穿', price: 299.00, stock: 160, category: '男装', img: images.jacket },
  { name: '修身休闲长裤', desc: '弹力混纺面料，久坐不紧绷', price: 199.00, stock: 210, category: '男装', img: images.jacket },

  { name: '女士连衣裙', desc: '法式复古碎花连衣裙，春夏新款', price: 199.00, stock: 300, category: '女装', img: images.dress },
  { name: '真丝通勤衬衫', desc: '柔和光泽与垂坠感，适合职场穿搭', price: 329.00, stock: 132, category: '女装', img: images.dress },
  { name: '高腰阔腿裤', desc: '利落剪裁，修饰腿型且便于搭配', price: 229.00, stock: 185, category: '女装', img: images.dress },
  { name: '针织开衫外套', desc: '细腻针织触感，空调房与早晚温差适用', price: 259.00, stock: 118, category: '女装', img: images.dress },

  { name: '深入理解计算机系统', desc: 'CSAPP经典教材，程序员必读', price: 139.00, stock: 200, category: '图书音像', img: images.books },
  { name: '算法导论 第三版', desc: '系统讲解算法设计与复杂度分析', price: 128.00, stock: 160, category: '图书音像', img: images.books },
  { name: '代码整洁之道', desc: '软件工程实践经典，提升代码可维护性', price: 79.00, stock: 220, category: '图书音像', img: images.book },
  { name: '设计心理学', desc: '理解用户行为与产品体验的入门读物', price: 69.00, stock: 150, category: '图书音像', img: images.coffeeBook },
  { name: '现代操作系统', desc: '操作系统原理经典教材，适合计算机专业学习', price: 118.00, stock: 130, category: '图书音像', img: images.books },
  { name: '蓝调爵士黑胶精选', desc: '经典爵士曲目合集，适合居家聆听', price: 199.00, stock: 70, category: '图书音像', img: images.coffeeBook },

  { name: '良品铺子坚果大礼包', desc: '年货礼盒，10袋装', price: 99.00, stock: 1000, category: '食品生鲜', img: images.nuts },
  { name: '每日坚果30日装', desc: '独立小包，办公室与早餐都方便', price: 129.00, stock: 600, category: '食品生鲜', img: images.nuts },
  { name: '智利车厘子礼盒', desc: '大果径精选，冷链配送到家', price: 268.00, stock: 220, category: '食品生鲜', img: images.fruit },
  { name: '云南蓝莓鲜果', desc: '酸甜适中，适合早餐和轻食搭配', price: 89.00, stock: 340, category: '食品生鲜', img: images.fruit },
  { name: '精品牛排套餐', desc: '家庭西餐组合，冷冻锁鲜配送', price: 199.00, stock: 180, category: '食品生鲜', img: images.food },

  { name: '海尔冰箱 500L', desc: '风冷无霜，一级能效，智能控温', price: 3999.00, stock: 30, category: '家用电器', img: images.fridge },
  { name: '美的滚筒洗衣机', desc: '10公斤容量，除菌洗与低噪运行', price: 2699.00, stock: 48, category: '家用电器', img: images.appliance },
  { name: '戴森 V12 吸尘器', desc: '轻量无线吸尘器，适合全屋清洁', price: 3899.00, stock: 44, category: '家用电器', img: images.appliance },
  { name: '小米空气净化器4', desc: '高效过滤，适合卧室与客厅使用', price: 999.00, stock: 92, category: '家用电器', img: images.appliance },

  { name: '简约布艺沙发', desc: '三人位，科技布面料，高回弹海绵', price: 2599.00, stock: 15, category: '家具家居', img: images.sofa },
  { name: '橡木餐桌套装', desc: '一桌四椅，适合现代家庭餐厅', price: 3299.00, stock: 22, category: '家具家居', img: images.chair },
  { name: '人体工学办公椅', desc: '可调腰托与头枕，适合长时间办公', price: 1299.00, stock: 75, category: '家具家居', img: images.chair },
  { name: '亚麻床品四件套', desc: '亲肤透气，低饱和配色适合卧室', price: 499.00, stock: 140, category: '家具家居', img: images.sofa },
];

async function syncProducts() {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [categoryRows] = await conn.query('SELECT category_id, name FROM categories');
    const categoryMap = new Map(categoryRows.map((row) => [row.name, row.category_id]));

    let inserted = 0;
    let updated = 0;

    for (const product of products) {
      const categoryId = categoryMap.get(product.category);
      if (!categoryId) throw new Error(`Category not found: ${product.category}`);

      const [existing] = await conn.query('SELECT product_id FROM products WHERE name = ?', [product.name]);
      if (existing.length) {
        await conn.query(
          `UPDATE products
           SET description = ?, price = ?, stock_quantity = ?, category_id = ?, image_url = ?, status = 'active'
           WHERE product_id = ?`,
          [product.desc, product.price, product.stock, categoryId, product.img, existing[0].product_id]
        );
        updated += 1;
      } else {
        await conn.query(
          `INSERT INTO products (name, description, price, stock_quantity, category_id, image_url, status)
           VALUES (?, ?, ?, ?, ?, ?, 'active')`,
          [product.name, product.desc, product.price, product.stock, categoryId, product.img]
        );
        inserted += 1;
      }
    }

    await conn.commit();
    console.log(`Product sync complete. inserted=${inserted}, updated=${updated}, total=${products.length}`);
  } catch (err) {
    await conn.rollback();
    console.error('Product sync failed:', err.message);
    process.exitCode = 1;
  } finally {
    conn.release();
    await pool.end();
  }
}

syncProducts();
