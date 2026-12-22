const productModel = require('../models/product.model');
const reviewModel = require('../models/review.model');
const { success, fail, list } = require('../utils/response');
const { isNonNegativeNumber, parsePagination } = require('../utils/validate');

function validateProduct(body) {
  if (body.price !== undefined && !isNonNegativeNumber(body.price)) return '价格必须是非负数';
  if (body.stockQuantity !== undefined &&
      !(Number.isInteger(Number(body.stockQuantity)) && Number(body.stockQuantity) >= 0)) {
    return '库存必须是非负整数';
  }
  return null;
}

exports.list = async (req, res, next) => {
  try {
    const { categoryId, keyword, status } = req.query;
    const { page, pageSize } = parsePagination(req.query);
    const { rows, total } = await productModel.findAll({
      page,
      pageSize,
      categoryId: categoryId ? parseInt(categoryId) : null,
      keyword,
      status: req.user?.role === 'admin' ? (status || undefined) : 'active'
    });
    res.json(list(rows, total, page, pageSize));
  } catch (err) {
    next(err);
  }
};

exports.detail = async (req, res, next) => {
  try {
    const product = await productModel.findById(req.params.id);
    if (!product) return res.status(404).json(fail('商品不存在'));
    const rating = await reviewModel.getAvgRating(req.params.id);
    res.json(success({ ...product, ...rating }));
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const error = validateProduct(req.body);
    if (error) return res.status(400).json(fail(error));
    const id = await productModel.create(req.body);
    res.status(201).json(success({ productId: id }, '创建成功'));
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const error = validateProduct(req.body);
    if (error) return res.status(400).json(fail(error));
    await productModel.update(req.params.id, req.body);
    res.json(success(null, '更新成功'));
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await productModel.remove(req.params.id);
    res.json(success(null, '删除成功'));
  } catch (err) {
    next(err);
  }
};
