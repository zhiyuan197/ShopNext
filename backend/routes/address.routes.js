const router = require('express').Router();
const { authRequired } = require('../middleware/auth');
const ctrl = require('../controllers/address.controller');

router.get('/', authRequired, ctrl.list);
router.post('/', authRequired, ctrl.create);
router.put('/:id', authRequired, ctrl.update);
router.delete('/:id', authRequired, ctrl.remove);

module.exports = router;
