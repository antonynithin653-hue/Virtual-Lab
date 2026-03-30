const Quiz = require('../models/Quiz');
const Lab = require('../models/Lab');

const seedQuizzes = [
  {
    labTitle: 'Bubble Sort Visualization',
    questions: [
      { question: 'What is the time complexity of Bubble Sort in the worst case?', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], correctIndex: 2, explanation: 'Bubble Sort compares every pair, resulting in O(n²) in the worst case.' },
      { question: 'How many passes does Bubble Sort need for n elements?', options: ['n', 'n-1', 'n/2', 'log n'], correctIndex: 1, explanation: 'Bubble Sort requires n-1 passes to fully sort n elements.' },
      { question: 'Bubble Sort is a _____ sorting algorithm.', options: ['Divide and Conquer', 'Greedy', 'Comparison-based', 'Hashing'], correctIndex: 2, explanation: 'Bubble Sort compares adjacent elements, making it comparison-based.' },
    ],
  },
  {
    labTitle: 'Caesar Cipher Encryption',
    questions: [
      { question: 'What does Caesar Cipher use to encrypt text?', options: ['XOR operation', 'Character shifting', 'Prime numbers', 'Hash functions'], correctIndex: 1, explanation: 'Caesar Cipher shifts each character by a fixed number of positions.' },
      { question: 'If shift=3, what does "A" encrypt to?', options: ['B', 'C', 'D', 'E'], correctIndex: 2, explanation: 'A shifted by 3 positions becomes D.' },
      { question: 'Caesar Cipher is a type of _____ cipher.', options: ['Asymmetric', 'Substitution', 'Transposition', 'Block'], correctIndex: 1, explanation: 'Caesar Cipher substitutes each letter with another letter.' },
    ],
  },
];

exports.getQuizByLab = async (req, res) => {
  try {
    const lab = await Lab.findById(req.params.labId);
    if (!lab) return res.status(404).json({ message: 'Lab not found' });

    let quiz = await Quiz.findOne({ labId: req.params.labId });

    if (!quiz) {
      // Try to seed a matching quiz
      const seed = seedQuizzes.find((q) => q.labTitle === lab.title);
      if (seed) {
        quiz = await Quiz.create({ labId: lab._id, questions: seed.questions });
      } else {
        // Generate generic quiz
        quiz = await Quiz.create({
          labId: lab._id,
          questions: [
            { question: `What is the main purpose of "${lab.title}"?`, options: ['Data storage', 'Algorithm implementation', 'UI design', 'Network communication'], correctIndex: 1, explanation: 'This experiment focuses on algorithm implementation.' },
            { question: 'Which programming paradigm is used in this experiment?', options: ['Functional', 'Object-Oriented', 'Procedural', 'Any of the above'], correctIndex: 3, explanation: 'This experiment can be implemented using any paradigm.' },
            { question: `What department does "${lab.title}" belong to?`, options: [lab.department, 'CSE', 'ECE', 'MECH'], correctIndex: 0, explanation: `This lab belongs to the ${lab.department} department.` },
          ],
        });
      }
    }

    // Hide correct answers — send only questions and options
    const safeQuiz = {
      _id: quiz._id,
      labId: quiz.labId,
      questions: quiz.questions.map((q, i) => ({
        _id: q._id,
        index: i,
        question: q.question,
        options: q.options,
      })),
    };
    res.json(safeQuiz);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.submitQuiz = async (req, res) => {
  try {
    const { answers } = req.body; // array of selected indices
    const quiz = await Quiz.findOne({ labId: req.params.labId });
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    let correct = 0;
    const results = quiz.questions.map((q, i) => {
      const isCorrect = answers[i] === q.correctIndex;
      if (isCorrect) correct++;
      return { question: q.question, selected: answers[i], correct: q.correctIndex, isCorrect, explanation: q.explanation };
    });

    const score = Math.round((correct / quiz.questions.length) * 100);
    res.json({ score, correct, total: quiz.questions.length, results, passed: score >= 60 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
