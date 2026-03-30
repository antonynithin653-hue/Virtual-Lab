const User = require('../models/User');
const Progress = require('../models/Progress');
const Certificate = require('../models/Certificate');

exports.getProfile = async (req, res) => {
  try {
    const progress = await Progress.findOne({ user: req.user._id });
    const certificates = await Certificate.find({ user: req.user._id });
    res.json({
      user: req.user,
      stats: {
        completedExperiments: progress?.completedExperiments || 0,
        averageScore: progress?.averageScore || 0,
        totalTimeSpent: progress?.totalTimeSpent || 0,
        certificates: certificates.length,
      },
      certificates,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, department, avatar } = req.body;
    const update = { name, department };
    if (avatar !== undefined) update.avatar = avatar;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      update,
      { new: true, runValidators: true }
    ).select('-password');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const allProgress = await Progress.find();
    const totalCompleted = allProgress.reduce((sum, p) => sum + p.completedExperiments, 0);
    const avgScore = allProgress.length
      ? Math.round(allProgress.reduce((sum, p) => sum + p.averageScore, 0) / allProgress.length)
      : 0;
    const totalCerts = await Certificate.countDocuments();
    res.json({ totalUsers, totalStudents, totalCompleted, avgScore, totalCerts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getTeacherStudents = async (req, res) => {
  try {
    const department = req.user.department;
    const students = await User.find({ role: 'student', department }).select('-password').sort({ createdAt: -1 });
    const performance = await Promise.all(students.map(async (student) => {
      const progress = await Progress.findOne({ user: student._id });
      const certs = await Certificate.countDocuments({ user: student._id });
      return {
        _id: student._id,
        name: student.name,
        email: student.email,
        department: student.department,
        joinedAt: student.createdAt,
        completedExperiments: progress?.completedExperiments || 0,
        totalExperiments: progress?.totalExperiments || 0,
        completionRate: progress?.totalExperiments > 0
          ? Math.round((progress.completedExperiments / progress.totalExperiments) * 100) : 0,
        averageScore: progress?.averageScore || 0,
        totalTimeSpent: progress?.totalTimeSpent || 0,
        certificates: certs,
        recentActivity: progress?.progress?.slice(-3) || [],
      };
    }));
    res.json({ department, students: performance });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getStudentPerformance = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password').sort({ createdAt: -1 });
    const performance = await Promise.all(students.map(async (student) => {
      const progress = await Progress.findOne({ user: student._id });
      const certs = await Certificate.countDocuments({ user: student._id });
      return {
        _id: student._id,
        name: student.name,
        email: student.email,
        department: student.department,
        joinedAt: student.createdAt,
        completedExperiments: progress?.completedExperiments || 0,
        totalExperiments: progress?.totalExperiments || 0,
        completionRate: progress?.totalExperiments > 0
          ? Math.round((progress.completedExperiments / progress.totalExperiments) * 100) : 0,
        averageScore: progress?.averageScore || 0,
        totalTimeSpent: progress?.totalTimeSpent || 0,
        certificates: certs,
        recentActivity: progress?.progress?.slice(-3) || [],
      };
    }));
    res.json(performance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
