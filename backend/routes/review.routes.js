const router = require('express').Router();
const { authRequired } = require('../middleware/auth');
const ctrl = require('../controllers/review.controller');

router.get('/products/:productId', ctrl.listByProduct);
router.post('/products/:productId', authRequired, ctrl.create);

module.exports = router;
