const mongoose = require('mongoose');

const labSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    department: { type: String, enum: ['CSE', 'ECE', 'AI & DS', 'Cyber Security', 'MECH', 'CIVIL', 'IT', 'BME', 'CHEM', 'EEE'], required: true },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    theory: { type: String, default: '' },
    algorithm: [{ type: String }],
    starterCode: { type: String, default: '' },
    expectedOutput: { type: String, default: '' },
    tags: [{ type: String }],
    duration: { type: Number, default: 30 },
    semester: { type: Number, default: 1 },
    labSubject: { type: String, default: '' },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lab', labSchema);
