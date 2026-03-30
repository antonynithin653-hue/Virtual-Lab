const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  labId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lab', required: true },
  questions: [{
    question: { type: String, required: true },
    options: [{ type: String }],
    correctIndex: { type: Number, required: true },
    explanation: { type: String, default: '' },
  }],
}, { timestamps: true });

module.exports = mongoose.model('Quiz', quizSchema);
