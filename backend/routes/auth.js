const router = require('express').Router();
const { register, login, getMe, sendRegisterOTP, verifyOTPAndRegister, updateTheme } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const User = require('../models/User');

router.post('/register', register);
router.post('/send-otp', sendRegisterOTP);
router.post('/verify-otp', verifyOTPAndRegister);
router.post('/login', login);
router.post('/theme', updateTheme);
router.get('/me', protect, getMe);

// Promote to admin using secret key
router.post('/make-admin', protect, async (req, res) => {
  const { secretKey } = req.body;
  if (secretKey !== 'VLAB_ADMIN_2024') return res.status(403).json({ message: 'Invalid secret key' });
  await User.findByIdAndUpdate(req.user._id, { role: 'admin' });
  res.json({ message: 'You are now an admin! Please login again.' });
});

module.exports = router;
