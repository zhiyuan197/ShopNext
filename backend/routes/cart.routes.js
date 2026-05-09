const router = require('express').Router();
const { authRequired } = require('../middleware/auth');
const ctrl = require('../controllers/cart.controller');

router.get('/', authRequired, ctrl.getCart);
router.post('/items', authRequired, ctrl.addItem);
router.put('/items/:itemId', authRequired, ctrl.updateItem);
router.delete('/items/:itemId', authRequired, ctrl.removeItem);

module.exports = router;
