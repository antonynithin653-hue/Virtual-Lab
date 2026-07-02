const TestSession = require('../models/TestSession');
const Lab = require('../models/Lab');
const Quiz = require('../models/Quiz');
const Certificate = require('../models/Certificate');
const crypto = require('crypto');

exports.createSession = async (req, res) => {
  try {
    const { title, subject, labId, durationHours = 2, passingScore = 60 } = req.body;
    if (!title || !subject || !labId) return res.status(400).json({ message: 'title, subject and labId are required' });

    const lab = await Lab.findById(labId);
    if (!lab) return res.status(404).json({ message: 'Lab not found' });

    const expiresAt = new Date(Date.now() + durationHours * 60 * 60 * 1000);
    const session = await TestSession.create({ title, subject, lab: labId, teacher: req.user._id, expiresAt, passingScore });

    const baseUrl = process.env.FRONTEND_URL ||
      (req.headers['x-forwarded-proto'] ? `${req.headers['x-forwarded-proto']}://${req.headers['x-forwarded-host']}` : null) ||
      `${req.protocol}://${req.get('host')}`;

    res.status(201).json({ session, joinLink: `${baseUrl}/session/join/${session.token}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getSessions = async (req, res) => {
  try {
    const sessions = await TestSession.find({ teacher: req.user._id })
      .populate('lab', 'title department difficulty')
      .sort({ createdAt: -1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getSessionResults = async (req, res) => {
  try {
    const session = await TestSession.findById(req.params.id)
      .populate('lab', 'title department difficulty')
      .populate('submissions.student', 'name email department');
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.teacher.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized' });
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteSession = async (req, res) => {
  try {
    await TestSession.findByIdAndDelete(req.params.id);
    res.json({ message: 'Session deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.joinSession = async (req, res) => {
  try {
    const session = await TestSession.findOne({ token: req.params.token }).populate('lab');
    if (!session) return res.status(404).json({ message: 'Invalid session link' });
    if (!session.isActive) return res.status(400).json({ message: 'This session has been closed by the teacher' });
    if (new Date() > session.expiresAt) return res.status(400).json({ message: 'This session has expired' });

    const existing = session.submissions.find(s => s.student.toString() === req.user._id.toString());

    let quiz = await Quiz.findOne({ labId: session.lab._id });
    if (!quiz) {
      quiz = await Quiz.create({
        labId: session.lab._id,
        questions: [
          { question: `What is the main concept of "${session.lab.title}"?`, options: ['Data storage', 'Algorithm implementation', 'UI design', 'Networking'], correctIndex: 1, explanation: 'This experiment focuses on algorithm implementation.' },
          { question: 'Which department does this lab belong to?', options: [session.lab.department, 'CSE', 'ECE', 'MECH'], correctIndex: 0, explanation: `This lab belongs to ${session.lab.department}.` },
          { question: 'What is the difficulty level of this experiment?', options: [session.lab.difficulty, 'Beginner', 'Intermediate', 'Advanced'], correctIndex: 0, explanation: `Difficulty is ${session.lab.difficulty}.` },
        ],
      });
    }

    const safeQuiz = {
      _id: quiz._id,
      questions: quiz.questions.map((q, i) => ({ _id: q._id, index: i, question: q.question, options: q.options })),
    };

    res.json({
      session: { _id: session._id, title: session.title, subject: session.subject, expiresAt: session.expiresAt, passingScore: session.passingScore, lab: session.lab },
      quiz: safeQuiz,
      submission: existing || null,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.submitLab = async (req, res) => {
  try {
    const { token, labCode } = req.body;
    const session = await TestSession.findOne({ token });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (new Date() > session.expiresAt) return res.status(400).json({ message: 'Session expired' });

    let sub = session.submissions.find(s => s.student.toString() === req.user._id.toString());
    if (!sub) {
      session.submissions.push({ student: req.user._id, studentName: req.user.name, studentEmail: req.user.email });
      sub = session.submissions[session.submissions.length - 1];
    }
    sub.labCode = labCode;
    sub.labSubmittedAt = new Date();
    sub.status = 'lab_done';
    await session.save();
    res.json({ message: 'Lab submitted successfully. Proceed to quiz.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.submitQuiz = async (req, res) => {
  try {
    const { token, answers } = req.body;
    const session = await TestSession.findOne({ token }).populate('lab');
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (new Date() > session.expiresAt) return res.status(400).json({ message: 'Session expired' });

    const sub = session.submissions.find(s => s.student.toString() === req.user._id.toString());
    if (!sub) return res.status(400).json({ message: 'Please submit the lab first' });
    if (sub.status === 'completed') return res.status(400).json({ message: 'Already submitted' });

    const quiz = await Quiz.findOne({ labId: session.lab._id });
    let correct = 0;
    const results = quiz.questions.map((q, i) => {
      const isCorrect = answers[i] === q.correctIndex;
      if (isCorrect) correct++;
      return { question: q.question, selected: answers[i], correct: q.correctIndex, isCorrect, explanation: q.explanation };
    });
    const score = Math.round((correct / quiz.questions.length) * 100);

    sub.quizAnswers = answers;
    sub.quizScore = score;
    sub.quizSubmittedAt = new Date();
    sub.status = 'completed';

    let certificate = null;
    if (score >= session.passingScore) {
      const certId = `VLAU-${session.token}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const existing = await Certificate.findOne({ user: req.user._id, lab: session.lab._id });
      if (!existing) {
        certificate = await Certificate.create({
          user: req.user._id,
          lab: session.lab._id,
          labTitle: session.lab.title,
          department: session.lab.department,
          score,
          certificateId: certId,
        });
      } else {
        certificate = existing;
      }
      sub.certificateId = certificate.certificateId;
    }

    await session.save();
    res.json({ score, correct, total: quiz.questions.length, results, passed: score >= session.passingScore, certificate });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateViolations = async (req, res) => {
  try {
    const { token, violations } = req.body;
    const session = await TestSession.findOne({ token });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    const sub = session.submissions.find(s => s.student.toString() === req.user._id.toString());
    if (sub) { sub.violations = violations; await session.save(); }
    res.json({ message: 'Violations updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
