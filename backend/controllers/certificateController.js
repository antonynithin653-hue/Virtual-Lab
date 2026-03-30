const Certificate = require('../models/Certificate');
const crypto = require('crypto');

exports.issueCertificate = async (req, res) => {
  try {
    const { labId, labTitle, department, score } = req.body;
    if (score < 60) return res.status(400).json({ message: 'Score must be at least 60% to earn a certificate' });

    const existing = await Certificate.findOne({ user: req.user._id, lab: labId });
    if (existing) return res.json(existing);

    const certificateId = `VLAU-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const cert = await Certificate.create({
      user: req.user._id,
      lab: labId,
      labTitle,
      department,
      score,
      certificateId,
    });
    res.status(201).json(cert);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyCertificates = async (req, res) => {
  try {
    const certs = await Certificate.find({ user: req.user._id }).sort({ issuedAt: -1 });
    res.json(certs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
