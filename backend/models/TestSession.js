const mongoose = require('mongoose');
const crypto = require('crypto');

const submissionSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentName: String,
  studentEmail: String,
  labCode: { type: String, default: '' },
  labSubmittedAt: Date,
  quizAnswers: [Number],
  quizScore: { type: Number, default: 0 },
  quizSubmittedAt: Date,
  status: { type: String, enum: ['joined', 'lab_done', 'completed'], default: 'joined' },
  certificateId: { type: String, default: '' },
  violations: { type: Number, default: 0 },
}, { timestamps: true });

const testSessionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subject: { type: String, required: true },
  lab: { type: mongoose.Schema.Types.ObjectId, ref: 'Lab', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  token: { type: String, unique: true, default: () => crypto.randomBytes(6).toString('hex').toUpperCase() },
  expiresAt: { type: Date, required: true },
  passingScore: { type: Number, default: 60 },
  submissions: [submissionSchema],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('TestSession', testSessionSchema);
