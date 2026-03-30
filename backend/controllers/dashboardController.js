const Progress = require('../models/Progress');
const Lab = require('../models/Lab');

exports.getDashboard = async (req, res) => {
  try {
    const user = req.user;

    // Get total labs available for user's department
    const totalAvailable = await Lab.countDocuments({ isPublished: true, department: user.department });

    let progress = await Progress.findOne({ user: user._id });
    if (!progress) {
      progress = await Progress.create({ user: user._id, totalExperiments: totalAvailable });
    } else {
      // Keep totalExperiments in sync with actual available labs
      progress.totalExperiments = totalAvailable;
      await progress.save();
    }

    // Build weekly activity from real lastAttempt timestamps
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const weeklyMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = days[d.getDay()];
      weeklyMap[key] = { day: key, experiments: 0, score: 0, _scores: [] };
    }

    progress.progress.forEach((p) => {
      if (!p.lastAttempt) return;
      const diff = Math.floor((today - new Date(p.lastAttempt)) / (1000 * 60 * 60 * 24));
      if (diff <= 6) {
        const key = days[new Date(p.lastAttempt).getDay()];
        if (weeklyMap[key]) {
          weeklyMap[key].experiments += 1;
          if (p.score > 0) weeklyMap[key]._scores.push(p.score);
        }
      }
    });

    const weeklyActivity = Object.values(weeklyMap).map(({ day, experiments, _scores }) => ({
      day,
      experiments,
      score: _scores.length ? Math.round(_scores.reduce((a, b) => a + b) / _scores.length) : 0,
    }));

    // Enrich recentProgress with lab titles
    const recentRaw = progress.progress.slice(-5).reverse();
    const labIds = recentRaw.map((p) => p.experimentId).filter((id) => id?.match(/^[a-f\d]{24}$/i));
    const labs = labIds.length ? await Lab.find({ _id: { $in: labIds } }).select('title') : [];
    const labMap = Object.fromEntries(labs.map((l) => [l._id.toString(), l.title]));

    const recentProgress = recentRaw.map((p) => ({
      experimentId: labMap[p.experimentId] || p.experimentId,
      completed: p.completed,
      score: p.score,
      attempts: p.attempts,
      timeTaken: p.timeTaken,
    }));

    res.json({
      stats: {
        totalExperiments: progress.totalExperiments,
        completedExperiments: progress.completedExperiments,
        averageScore: progress.averageScore,
        totalTimeSpent: progress.totalTimeSpent,
        completionRate: progress.totalExperiments > 0
          ? Math.round((progress.completedExperiments / progress.totalExperiments) * 100)
          : 0,
      },
      weeklyActivity,
      recentProgress,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProgress = async (req, res) => {
  try {
    const { experimentId, score, timeTaken } = req.body;
    let progress = await Progress.findOne({ user: req.user._id });
    if (!progress) return res.status(404).json({ message: 'Progress record not found' });

    const existing = progress.progress.find((p) => p.experimentId === experimentId);
    if (existing) {
      existing.attempts += 1;
      const prevScore = existing.score;
      existing.score = Math.max(existing.score, score);
      existing.completed = existing.score >= 60;
      existing.lastAttempt = new Date();
      // Only add time for new attempts, not re-runs of same experiment
      if (existing.attempts === 1) progress.totalTimeSpent += timeTaken;
      existing.timeTaken = timeTaken;
    } else {
      progress.progress.push({ experimentId, score, timeTaken, completed: score >= 60, attempts: 1, lastAttempt: new Date() });
      progress.totalTimeSpent += timeTaken;
    }

    // Recalculate stats from actual data
    progress.completedExperiments = progress.progress.filter((p) => p.completed).length;
    const scores = progress.progress.filter((p) => p.score > 0).map((p) => p.score);
    progress.averageScore = scores.length ? Math.round(scores.reduce((a, b) => a + b) / scores.length) : 0;

    await progress.save();
    res.json({ message: 'Progress updated', progress });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
