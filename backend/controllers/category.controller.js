const categoryModel = require('../models/category.model');
const { success, fail } = require('../utils/response');

exports.list = async (req, res, next) => {
  try {
    const categories = await categoryModel.findAll();
    res.json(success(categories));
  } catch (err) {
    next(err);
  }
};

exports.tree = async (req, res, next) => {
  try {
    const tree = await categoryModel.findTree();
    res.json(success(tree));
  } catch (err) {
    next(err);
  }
};

exports.detail = async (req, res, next) => {
  try {
    const cat = await categoryModel.findById(req.params.id);
    if (!cat) return res.status(404).json(fail('分类不存在'));
    res.json(success(cat));
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const id = await categoryModel.create(req.body);
    res.status(201).json(success({ categoryId: id }, '创建成功'));
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    await categoryModel.update(req.params.id, req.body);
    res.json(success(null, '更新成功'));
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await categoryModel.remove(req.params.id);
    res.json(success(null, '删除成功'));
  } catch (err) {
    next(err);
  }
};
