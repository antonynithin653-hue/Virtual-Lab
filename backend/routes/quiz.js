const router = require('express').Router();
const { getQuizByLab, submitQuiz } = require('../controllers/quizController');
const { protect } = require('../middleware/auth');

router.get('/:labId', protect, getQuizByLab);
router.post('/:labId/submit', protect, submitQuiz);

module.exports = router;
