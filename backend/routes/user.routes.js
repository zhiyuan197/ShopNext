const router = require('express').Router();
const { authRequired } = require('../middleware/auth');
const ctrl = require('../controllers/user.controller');

router.get('/profile', authRequired, ctrl.getProfile);
router.put('/profile', authRequired, ctrl.updateProfile);

module.exports = router;
