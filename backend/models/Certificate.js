const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lab: { type: mongoose.Schema.Types.ObjectId, ref: 'Lab', required: true },
  labTitle: { type: String, required: true },
  department: { type: String, required: true },
  score: { type: Number, required: true },
  issuedAt: { type: Date, default: Date.now },
  certificateId: { type: String, unique: true },
}, { timestamps: true });

module.exports = mongoose.model('Certificate', certificateSchema);
