const router = require('express').Router();
const { getLabs, getLabById, runCode } = require('../controllers/labController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getLabs);
router.get('/:id', protect, getLabById);
router.post('/run', protect, runCode);

module.exports = router;
