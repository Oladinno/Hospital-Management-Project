const router = require('express').Router();
const ctrl = require('../controllers/doctorController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/',    authorize('admin','receptionist','doctor'), ctrl.getAll);
router.get('/:id', authorize('admin','receptionist','doctor'), ctrl.getById);
router.post('/',   authorize('admin'),                          ctrl.create);
router.put('/:id', authorize('admin'),                          ctrl.update);
router.delete('/:id', authorize('admin'),                       ctrl.remove);

module.exports = router;
