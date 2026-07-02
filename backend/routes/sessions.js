const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const TestSession = require('../models/TestSession');
const {
  createSession, getSessions, getSessionResults, deleteSession,
  joinSession, submitLab, submitQuiz, updateViolations,
} = require('../controllers/sessionController');

// Public preview route — serves OG meta tags for WhatsApp/social link previews
router.get('/preview/:token', async (req, res) => {
  try {
    const session = await TestSession.findOne({ token: req.params.token }).populate('lab', 'title department');
    const title = session ? `${session.title} — Virtual Lab AU` : 'Virtual Lab Platform — Anna University';
    const desc = session
      ? `Join the proctored lab session: ${session.subject} | ${session.lab?.title || ''} | Anna University`
      : 'Virtual Lab Platform for Engineering Students — Anna University';
    const url = `${process.env.FRONTEND_URL}/session/join/${req.params.token}`;
    res.send(`<!DOCTYPE html><html><head>
      <meta charset="UTF-8"/>
      <title>${title}</title>
      <meta name="description" content="${desc}"/>
      <meta property="og:title" content="${title}"/>
      <meta property="og:description" content="${desc}"/>
      <meta property="og:url" content="${url}"/>
      <meta property="og:type" content="website"/>
      <meta property="og:site_name" content="VirtualLab AU — Anna University"/>
      <meta name="twitter:card" content="summary"/>
      <meta name="twitter:title" content="${title}"/>
      <meta name="twitter:description" content="${desc}"/>
      <meta http-equiv="refresh" content="0;url=${url}"/>
    </head><body><a href="${url}">${title}</a></body></html>`);
  } catch {
    res.redirect(`${process.env.FRONTEND_URL}`);
  }
});

// Admin routes
router.post('/', protect, createSession);
router.get('/', protect, getSessions);
router.get('/:id/results', protect, getSessionResults);
router.delete('/:id', protect, deleteSession);

// Student routes
router.get('/join/:token', protect, joinSession);
router.post('/submit-lab', protect, submitLab);
router.post('/submit-quiz', protect, submitQuiz);
router.post('/violations', protect, updateViolations);

module.exports = router;
