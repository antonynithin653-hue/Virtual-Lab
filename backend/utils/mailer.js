const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

exports.sendOTP = async (to, otp) => {
  await transporter.sendMail({
    from: `"Virtual Lab - Anna University" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Your OTP for Virtual Lab Registration',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:8px;">
        <h2 style="color:#3b82f6;margin-bottom:8px;">Virtual Lab</h2>
        <p style="color:#64748b;">Anna University — Regulation 2021</p>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0;">
        <p style="font-size:15px;color:#1e293b;">Your OTP for registration:</p>
        <div style="font-size:36px;font-weight:bold;letter-spacing:8px;color:#3b82f6;text-align:center;padding:16px 0;">${otp}</div>
        <p style="color:#64748b;font-size:13px;">This OTP is valid for <strong>10 minutes</strong>. Do not share it with anyone.</p>
      </div>
    `,
  });
};
