const reviewModel = require('../models/review.model');
const { success, fail, list } = require('../utils/response');

exports.create = async (req, res, next) => {
  try {
    const productId = req.params.productId;
    const { rating, content } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json(fail('评分必须在1-5之间'));
    }
    const id = await reviewModel.create({
      userId: req.user.userId,
      productId: parseInt(productId),
      rating,
      content
    });
    res.status(201).json(success({ reviewId: id }, '评价成功'));
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json(fail('您已评价过该商品'));
    }
    next(err);
  }
};

exports.listByProduct = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 20 } = req.query;
    const { rows, total } = await reviewModel.findByProduct(req.params.productId, {
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    });
    const stats = await reviewModel.getAvgRating(req.params.productId);
    res.json(list(rows, total, parseInt(page), parseInt(pageSize)));
  } catch (err) {
    next(err);
  }
};
