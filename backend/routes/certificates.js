const router = require('express').Router();
const { issueCertificate, getMyCertificates } = require('../controllers/certificateController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getMyCertificates);
router.post('/issue', protect, issueCertificate);

module.exports = router;
