const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model');
const cartModel = require('../models/cart.model');
const { success, fail } = require('../utils/response');

exports.register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json(fail('用户名、邮箱和密码为必填项'));
    }
    if (password.length < 6) {
      return res.status(400).json(fail('密码长度不能少于6位'));
    }

    const existingUser = await userModel.findByUsername(username);
    if (existingUser) {
      return res.status(400).json(fail('用户名已被注册'));
    }
    const existingEmail = await userModel.findByEmail(email);
    if (existingEmail) {
      return res.status(400).json(fail('邮箱已被注册'));
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = await userModel.create({ username, email, passwordHash });
    // 为新用户创建购物车
    await cartModel.findOrCreateByUserId(userId);

    res.status(201).json(success({ userId }, '注册成功'));
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json(fail('用户名和密码为必填项'));
    }

    const user = await userModel.findByUsername(username);
    if (!user) {
      return res.status(400).json(fail('用户名或密码错误'));
    }
    if (user.status !== 'active') {
      return res.status(403).json(fail('账号已被禁用，请联系管理员'));
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(400).json(fail('用户名或密码错误'));
    }

    await cartModel.findOrCreateByUserId(user.user_id);

    const token = jwt.sign(
      { userId: user.user_id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json(success({
      token,
      user: {
        userId: user.user_id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatar_url
      }
    }, '登录成功'));
  } catch (err) {
    next(err);
  }
};
