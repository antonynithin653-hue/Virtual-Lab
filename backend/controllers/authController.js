const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Progress = require('../models/Progress');
const { sendOTP } = require('../utils/mailer');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const otpStore = {};

exports.sendRegisterOTP = async (req, res) => {
  try {
    const { name, email, password, department } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already registered' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore[email] = { otp, expires: Date.now() + 10 * 60 * 1000, userData: { name, email, password, department, role: req.body.role || 'student' } };

    let emailSent = false;
    try { 
      await sendOTP(email, otp); 
      emailSent = true; 
    } catch (e) { 
      console.error('Email send failed:', e.message);
      console.log(`OTP for ${email}: ${otp}`);
    }

    res.json({
      message: emailSent ? 'OTP sent to your email' : 'OTP generated (check server console)',
      ...(process.env.NODE_ENV === 'development' && !emailSent ? { otp } : {}),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.verifyOTPAndRegister = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const record = otpStore[email];

    if (!record) return res.status(400).json({ message: 'OTP not found. Please register again.' });
    if (Date.now() > record.expires) { delete otpStore[email]; return res.status(400).json({ message: 'OTP expired' }); }
    if (record.otp !== otp) return res.status(400).json({ message: 'Invalid OTP' });

    const { name, password, department, role } = record.userData;
    delete otpStore[email];

    const user = await User.create({ name, email, password, department, role: role || 'student' });
    if (role !== 'teacher') await Progress.create({ user: user._id });

    const token = signToken(user._id);
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, department: user.department, theme: user.theme || 'ocean' },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.register = async (req, res) => {
  try {
    const { name, email, password, department } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already registered' });

    const user = await User.create({ name, email, password, department });
    await Progress.create({ user: user._id });

    const token = signToken(user._id);
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, department: user.department, theme: user.theme || 'ocean' },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });

    const token = signToken(user._id);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, department: user.department, theme: user.theme || 'ocean' },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateTheme = async (req, res) => {
  try {
    const { email, theme } = req.body;
    await User.findOneAndUpdate({ email }, { theme });
    res.json({ message: 'Theme updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMe = async (req, res) => {
  res.json({ user: req.user });
};
