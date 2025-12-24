
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Use app password, not regular password
  },
});

async function sendVerificationEmail(to, otp) {
  const subject = 'Your DailyDash Email Verification Code';
  const html = `<p>Your OTP for DailyDash email verification is: <b>${otp}</b></p><p>This code is valid for 10 minutes.</p>`;
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      html,
    };
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Nodemailer error:', error.message || error);
    throw error;
  }
}

module.exports = { sendVerificationEmail };
