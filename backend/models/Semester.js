const mongoose = require('mongoose');

const experimentSchema = new mongoose.Schema({
  expNumber: { type: Number, required: true },
  title: { type: String, required: true },
  aim: { type: String, required: true },
  theory: { type: String, required: true },
  algorithm: [{ type: String }],
  starterCode: { type: String, default: '' },
  expectedOutput: { type: String, default: '' },
  language: { type: String, default: 'python' },
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  duration: { type: Number, default: 30 },
});

const subjectSchema = new mongoose.Schema({
  subjectCode: { type: String, required: true },
  subjectName: { type: String, required: true },
  experiments: [experimentSchema],
});

const semesterSchema = new mongoose.Schema({
  department: { type: String, required: true },
  semesterNumber: { type: Number, required: true, min: 1, max: 8 },
  subjects: [subjectSchema],
}, { timestamps: true });

semesterSchema.index({ department: 1, semesterNumber: 1 }, { unique: true });

module.exports = mongoose.model('Semester', semesterSchema);
