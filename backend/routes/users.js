const router = require('express').Router();
const { getProfile, updateProfile, getAllUsers, getAllStats, getStudentPerformance, getTeacherStudents } = require('../controllers/adminController');
const { protect, adminOnly, teacherOnly } = require('../middleware/auth');

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.get('/admin/users', protect, adminOnly, getAllUsers);
router.get('/admin/stats', protect, adminOnly, getAllStats);
router.get('/admin/performance', protect, adminOnly, getStudentPerformance);
router.get('/teacher/students', protect, teacherOnly, getTeacherStudents);

module.exports = router;
