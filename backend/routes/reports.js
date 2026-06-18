const router = require('express').Router();
const ctrl = require('../controllers/reportController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.use(authorize('admin'));

router.get('/patients',    ctrl.patientReport);
router.get('/appointments', ctrl.appointmentReport);
router.get('/revenue',     ctrl.revenueReport);
router.get('/prescriptions', ctrl.prescriptionReport);

module.exports = router;
