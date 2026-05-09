const router = require('express').Router();
const { authRequired, adminRequired } = require('../middleware/auth');
const ctrl = require('../controllers/order.controller');

router.post('/', authRequired, ctrl.create);
router.get('/', authRequired, ctrl.myOrders);
router.get('/all', authRequired, adminRequired, ctrl.allOrders);
router.get('/:id', authRequired, ctrl.detail);
router.put('/:id/status', authRequired, adminRequired, ctrl.updateStatus);

module.exports = router;
