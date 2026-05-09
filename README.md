# ShopNext - 电商平台管理系统

## 📋 项目概述

ShopNext 是一个功能完整的现代化电商平台系统，采用前后端分离架构。该项目提供完整的商品管理、用户认证、购物车、订单处理等核心电商功能，支持多角色管理（普通用户和管理员）。

### 核心特性

- 👥 **用户管理**：用户注册、登录、个人资料管理
- 🛍️ **商品管理**：分类管理、商品浏览、搜索、库存管理
- 🛒 **购物车系统**：添加移除商品、实时购物车管理
- 📦 **订单系统**：订单创建、支付、物流追踪、订单详情查询
- 🏠 **收货地址**：地址管理、默认地址设置
- ⭐ **评价系统**：商品评价、评分、评价展示
- 👨‍💼 **后台管理**：商品、分类、订单、用户管理
- 🔐 **安全认证**：JWT 令牌认证、密码加密、权限控制

---

## 🏗️ 技术栈

### 后端 (Backend)
- **框架**：Express.js 4.21.0
- **数据库**：MySQL 2 (mysql2 3.11.0)
- **认证**：JWT (jsonwebtoken 9.0.2)
- **加密**：bcryptjs 2.4.3
- **跨域**：CORS 2.8.5
- **环境管理**：dotenv 16.4.5
- **Node.js**：14.0+

### 前端 (Frontend)
- **框架**：React 18.3.1
- **构建工具**：Vite 6.0.0
- **UI 组件库**：Ant Design 5.22.0
- **路由**：React Router v6 6.28.0
- **HTTP 客户端**：Axios 1.7.7
- **状态管理**：Zustand 5.0.0
- **图标库**：Ant Design Icons 5.5.0
- **测试框架**：Playwright 1.59.1

### 数据库
- **数据库**：MySQL 8.0+
- **字符集**：utf8mb4
- **支持**：级联分类、全文搜索、数据约束

---

## 📁 项目结构

```
ShopNext/
├── backend/                          # 后端服务
│   ├── config/
│   │   └── db.js                    # 数据库连接配置
│   ├── controllers/                 # 业务逻辑层
│   │   ├── auth.controller.js       # 认证控制器
│   │   ├── user.controller.js       # 用户控制器
│   │   ├── product.controller.js    # 商品控制器
│   │   ├── category.controller.js   # 分类控制器
│   │   ├── cart.controller.js       # 购物车控制器
│   │   ├── order.controller.js      # 订单控制器
│   │   ├── address.controller.js    # 地址控制器
│   │   └── review.controller.js     # 评价控制器
│   ├── middleware/                  # 中间件
│   │   ├── auth.js                  # 认证中间件
│   │   └── errorHandler.js          # 错误处理
│   ├── models/                      # 数据模型层
│   ├── routes/                      # API 路由
│   ├── scripts/
│   │   ├── seed.js                  # 数据初始化脚本
│   │   └── sync-products.js         # 商品同步脚本
│   ├── utils/
│   │   └── response.js              # 响应工具函数
│   ├── server.js                    # 服务器入口
│   └── package.json                 # 依赖配置
│
├── frontend/                         # 前端应用
│   ├── src/
│   │   ├── api/                     # API 调用层
│   │   │   ├── auth.js              # 认证 API
│   │   │   ├── user.js              # 用户 API
│   │   │   ├── product.js           # 商品 API
│   │   │   ├── cart.js              # 购物车 API
│   │   │   ├── order.js             # 订单 API
│   │   │   ├── address.js           # 地址 API
│   │   │   ├── category.js          # 分类 API
│   │   │   ├── review.js            # 评价 API
│   │   │   └── index.js             # API 入口
│   │   ├── components/              # 可复用组件
│   │   │   ├── MainLayout.jsx       # 主布局
│   │   │   ├── AdminLayout.jsx      # 管理员布局
│   │   │   └── ErrorBoundary.jsx    # 错误边界
│   │   ├── pages/                   # 页面组件
│   │   │   ├── Home.jsx             # 首页
│   │   │   ├── ProductDetail.jsx    # 商品详情
│   │   │   ├── Cart.jsx             # 购物车
│   │   │   ├── Checkout.jsx         # 结算页
│   │   │   ├── Login.jsx            # 登录
│   │   │   ├── Register.jsx         # 注册
│   │   │   ├── Profile.jsx          # 用户信息
│   │   │   ├── Orders.jsx           # 订单列表
│   │   │   ├── OrderDetail.jsx      # 订单详情
│   │   │   └── Admin/               # 管理后台
│   │   │       ├── Dashboard.jsx    # 仪表板
│   │   │       ├── Products.jsx     # 商品管理
│   │   │       ├── Categories.jsx   # 分类管理
│   │   │       └── Orders.jsx       # 订单管理
│   │   ├── router/
│   │   │   └── index.jsx            # 路由配置
│   │   ├── store/                   # 状态管理
│   │   │   ├── auth.js              # 认证状态
│   │   │   └── cart.js              # 购物车状态
│   │   ├── utils/
│   │   │   └── productImage.js      # 图片处理工具
│   │   ├── App.jsx                  # 根组件
│   │   ├── main.jsx                 # 入口文件
│   │   └── styles.css               # 全局样式
│   ├── index.html                   # HTML 模板
│   ├── vite.config.js               # Vite 配置
│   └── package.json                 # 依赖配置
│
├── output/                           # 文档和测试输出
│   ├── doc/                          # 数据库文档
│   │   ├── generate_ecommerce_db_doc.py
│   │   └── render_er_png.cjs
│   └── playwright/                   # E2E 测试脚本
│       ├── verify_product_ui.mjs
│       ├── verify_product_ui.py
│       └── verify_clothing_footer.mjs
│
├── schema.sql                        # 数据库初始化脚本
└── README.md                         # 项目说明文档
```

---

## 🚀 快速开始

### 前置要求

- Node.js 14.0 或更高版本
- MySQL 8.0 或更高版本
- npm 或 yarn 包管理器

### 安装步骤

#### 1. 克隆项目
```bash
git clone <repository-url>
cd ShopNext
```

#### 2. 数据库初始化
```bash
# 创建数据库
mysql -u root -p < schema.sql
```

#### 3. 后端配置与运行

```bash
# 进入后端目录
cd backend

# 安装依赖
npm install

# 配置环境变量（创建 .env 文件）
# 示例内容：
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=your_password
# DB_NAME=ecommerce
# JWT_SECRET=your_secret_key
# PORT=3000

# 开发模式运行（带文件监听）
npm run dev

# 或生产模式运行
npm start

# 执行数据初始化脚本（可选）
npm run sync:products
```

后端服务将运行在 `http://localhost:3000`

#### 4. 前端配置与运行

```bash
# 进入前端目录
cd ../frontend

# 安装依赖
npm install

# 开发模式运行
npm run dev

# 生产构建
npm run build

# 预览生产构建
npm run preview
```

前端应用将运行在 `http://localhost:5173`（Vite 默认端口）

---

## 📚 API 文档

### 认证相关
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/logout` - 用户登出

### 用户相关
- `GET /api/user/profile` - 获取用户信息
- `PUT /api/user/profile` - 更新用户信息
- `PUT /api/user/password` - 修改密码

### 商品相关
- `GET /api/products` - 获取商品列表
- `GET /api/products/:id` - 获取商品详情
- `POST /api/products` - 创建商品（管理员）
- `PUT /api/products/:id` - 更新商品（管理员）
- `DELETE /api/products/:id` - 删除商品（管理员）

### 分类相关
- `GET /api/categories` - 获取分类列表
- `GET /api/categories/tree` - 获取分类树形结构
- `POST /api/categories` - 创建分类（管理员）
- `PUT /api/categories/:id` - 更新分类（管理员）
- `DELETE /api/categories/:id` - 删除分类（管理员）

### 购物车相关
- `GET /api/cart` - 获取购物车
- `POST /api/cart/items` - 添加购物车项
- `PUT /api/cart/items/:id` - 更新购物车项
- `DELETE /api/cart/items/:id` - 移除购物车项
- `DELETE /api/cart/clear` - 清空购物车

### 订单相关
- `GET /api/orders` - 获取用户订单列表
- `GET /api/orders/:id` - 获取订单详情
- `POST /api/orders` - 创建订单
- `PUT /api/orders/:id/status` - 更新订单状态（管理员）
- `DELETE /api/orders/:id` - 取消订单

### 地址相关
- `GET /api/addresses` - 获取用户地址列表
- `POST /api/addresses` - 新增地址
- `PUT /api/addresses/:id` - 更新地址
- `DELETE /api/addresses/:id` - 删除地址
- `PUT /api/addresses/:id/default` - 设置默认地址

### 评价相关
- `GET /api/reviews/product/:id` - 获取商品评价列表
- `POST /api/reviews` - 发表评价
- `PUT /api/reviews/:id` - 更新评价
- `DELETE /api/reviews/:id` - 删除评价

---

## 🔐 安全特性

- ✅ JWT 令牌认证
- ✅ 密码加密存储（bcryptjs）
- ✅ CORS 跨域资源共享
- ✅ 请求验证和错误处理
- ✅ 角色权限控制
- ✅ SQL 注入防护（使用参数化查询）

---

## 📝 数据库表设计

### 主要表

| 表名 | 说明 | 主要字段 |
|------|------|--------|
| users | 用户表 | user_id, username, email, role, status |
| categories | 商品分类 | category_id, name, parent_id（支持层级） |
| products | 商品 | product_id, name, price, stock_quantity, category_id |
| shopping_carts | 购物车 | cart_id, user_id |
| cart_items | 购物车项 | cart_item_id, cart_id, product_id, quantity |
| orders | 订单 | order_id, user_id, total_amount, status, order_no |
| addresses | 收货地址 | address_id, user_id, receiver_info, is_default |
| reviews | 商品评价 | review_id, user_id, product_id, rating, content |

---

## 🧪 测试

项目包含 Playwright E2E 测试脚本：

```bash
# 运行 Playwright 测试
cd output/playwright
npx playwright test

# 或运行特定测试
npx playwright test verify_product_ui.mjs
```

---

## 📄 环境变量配置

后端需要在根目录创建 `.env` 文件：

```env
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ecommerce

# 服务器配置
PORT=3000
NODE_ENV=development

# JWT 配置
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d

# 跨域配置
CORS_ORIGIN=http://localhost:5173
```

---

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交改动 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

---

## 📜 许可证

本项目采用 MIT 许可证。详见 LICENSE 文件。

---

## 📞 联系方式

如有问题或建议，请通过以下方式联系：

- 提交 Issue
- 发起 Pull Request
- 邮件咨询

---

## 🔄 更新日志

### v1.0.0
- ✨ 项目初始化
- ✨ 完成核心功能（商品、订单、购物车等）
- ✨ 实现用户认证和授权
- ✨ 建立管理后台界面

---

**最后更新**：2026年5月9日
