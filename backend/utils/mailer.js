const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  tls: { rejectUnauthorized: false },
});

// Verify transporter on startup
transporter.verify((err) => {
  if (err) console.error('Email transporter error:', err.message);
  else console.log('Email transporter ready');
});

exports.sendOTP = async (to, otp) => {
  await transporter.sendMail({
    from: `"Virtual Lab Platform \u2014 Anna University" <${process.env.EMAIL_USER}>`,
    to,
    subject: '\ud83e\uddea Virtual Lab Platform \u2014 Anna University | OTP Verification',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
        <div style="background:linear-gradient(135deg,#2563eb,#7c3aed);padding:28px 32px;text-align:center;">
          <h1 style="color:#ffffff;margin:0;font-size:22px;">&#129514; Virtual Lab Platform</h1>
          <p style="color:#bfdbfe;margin:6px 0 0;font-size:13px;">Anna University &mdash; Regulation 2021</p>
        </div>
        <div style="padding:32px;background:#ffffff;">
          <p style="font-size:15px;color:#1e293b;margin-top:0;">Hello,</p>
          <p style="font-size:15px;color:#475569;">Thank you for registering on <strong>Virtual Lab Platform &mdash; Anna University</strong>. Use the OTP below to verify your email:</p>
          <div style="background:#f1f5f9;border-radius:10px;padding:24px;text-align:center;margin:24px 0;">
            <p style="margin:0 0 8px;font-size:13px;color:#64748b;letter-spacing:1px;text-transform:uppercase;">Your One-Time Password</p>
            <div style="font-size:42px;font-weight:bold;letter-spacing:10px;color:#2563eb;">${otp}</div>
          </div>
          <p style="color:#64748b;font-size:13px;">Valid for <strong>10 minutes</strong>. Do not share with anyone.</p>
        </div>
        <div style="background:#f8fafc;padding:16px 32px;text-align:center;border-top:1px solid #e2e8f0;">
          <p style="margin:0;font-size:12px;color:#94a3b8;">&copy; Virtual Lab Platform &mdash; Anna University</p>
        </div>
      </div>
    `,
  });
};
