const router = require('express').Router();
const ctrl = require('../controllers/billingController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/',    authorize('admin','billing'),     ctrl.getAll);
router.get('/:id', authorize('admin','billing'),     ctrl.getById);
router.post('/',   authorize('admin','billing'),     ctrl.create);
router.put('/:id/pay', authorize('admin','billing'), ctrl.recordPayment);
router.delete('/:id', authorize('admin'),             ctrl.remove);

module.exports = router;
