import nodemailer from 'nodemailer';

const isEmailConfigured = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASSWORD;
  return user && pass && user !== 'your_email@gmail.com' && pass !== 'your_gmail_app_password';
};

// Create transporter lazily so it reads env vars AFTER dotenv.config() has run
const getTransporter = () => nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  },
  tls: { rejectUnauthorized: false }
});

export const sendOTPEmail = async (email, otp, username = 'User') => {
  if (!isEmailConfigured()) {
    console.log(`[DEV MODE] OTP for ${email}: ${otp}`);
    return true; // pretend email was sent
  }
  const transporter = getTransporter();
  const mailOptions = {
    from: `"InfinityCode" <${process.env.EMAIL_FROM}>`,
    to: email,
    subject: 'Email Verification - InfinityCode',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .otp-box { background: white; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; border: 2px dashed #667eea; }
          .otp { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚀 InfinityCode</h1>
            <p>Verification Code</p>
          </div>
          <div class="content">
            <h2>Hello ${username}!</h2>
            <p>Thank you for signing up with InfinityCode. Please use the following OTP to verify your email address:</p>
            <div class="otp-box">
              <div class="otp">${otp}</div>
            </div>
            <p><strong>This OTP will expire in ${process.env.OTP_EXPIRE_MINUTES || 5} minutes.</strong></p>
            <p>If you didn't request this verification, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} InfinityCode. All rights reserved.</p>
            <p>Inspired by modern competitive programming platforms.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Email Error:', error);
    return false;
  }
};

export const sendWelcomeEmail = async (email, username) => {
  const transporter = getTransporter();
  const mailOptions = {
    from: `"InfinityCode" <${process.env.EMAIL_FROM}>`,
    to: email,
    subject: 'Welcome to InfinityCode!',
    html: `
      <!DOCTYPE html>
      <html>
      <body style="font-family: Arial, sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #667eea;">Welcome to InfinityCode! 🎉</h1>
          <p>Hi ${username},</p>
          <p>Your email has been successfully verified! You're now ready to start your coding journey.</p>
          <p>Get started by:</p>
          <ul>
            <li>Solving practice problems</li>
            <li>Participating in contests</li>
            <li>Tracking your progress</li>
          </ul>
          <p>Happy coding!</p>
          <p>- The InfinityCode Team</p>
        </div>
      </body>
      </html>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Email Error:', error);
    return false;
  }
};
