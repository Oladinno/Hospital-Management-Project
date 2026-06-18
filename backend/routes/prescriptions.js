const router = require('express').Router();
const ctrl = require('../controllers/prescriptionController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/',    authorize('admin','doctor','pharmacist'), ctrl.getAll);
router.get('/:id', authorize('admin','doctor','pharmacist'), ctrl.getById);
router.post('/',   authorize('admin','doctor'),              ctrl.create);
router.delete('/:id', authorize('admin'),                    ctrl.remove);

module.exports = router;
