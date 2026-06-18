const router = require('express').Router();
const { login, getProfile } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post('/login', login);
router.get('/profile', authenticate, getProfile);

module.exports = router;
