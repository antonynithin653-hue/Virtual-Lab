const router = require('express').Router();
const { getDashboard, updateProgress } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getDashboard);
router.post('/progress', protect, updateProgress);

module.exports = router;
