const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  createSession, getSessions, getSessionResults, deleteSession,
  joinSession, submitLab, submitQuiz,
} = require('../controllers/sessionController');

// Admin routes (protect only — any logged in user can manage their own sessions)
router.post('/', protect, createSession);
router.get('/', protect, getSessions);
router.get('/:id/results', protect, getSessionResults);
router.delete('/:id', protect, deleteSession);

// Student routes
router.get('/join/:token', protect, joinSession);
router.post('/submit-lab', protect, submitLab);
router.post('/submit-quiz', protect, submitQuiz);

module.exports = router;
