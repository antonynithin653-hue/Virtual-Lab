const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  experimentId: String,
  completed: { type: Boolean, default: false },
  score: { type: Number, default: 0 },
  timeTaken: { type: Number, default: 0 }, // seconds
  attempts: { type: Number, default: 0 },
  lastAttempt: { type: Date, default: null },
});

const progressTrackingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    totalExperiments: { type: Number, default: 0 },
    completedExperiments: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    totalTimeSpent: { type: Number, default: 0 },
    progress: [progressSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Progress', progressTrackingSchema);
