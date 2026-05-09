const router = require('express').Router();
const { authRequired, adminRequired } = require('../middleware/auth');
const ctrl = require('../controllers/product.controller');

router.get('/', ctrl.list);
router.get('/:id', ctrl.detail);
router.post('/', authRequired, adminRequired, ctrl.create);
router.put('/:id', authRequired, adminRequired, ctrl.update);
router.delete('/:id', authRequired, adminRequired, ctrl.remove);

module.exports = router;
