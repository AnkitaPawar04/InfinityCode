import User from '../models/User.js';
import EmailOTP from '../models/EmailOTP.js';
import { generateToken, generateRefreshToken } from '../utils/jwt.js';
import { generateOTP, getOTPExpiry, isOTPExpired } from '../utils/otp.js';
import { sendOTPEmail, sendWelcomeEmail } from '../utils/email.js';

// Register new user
export const register = async (req, res) => {
  try {
    const { email, password, username } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ 
      where: { email } 
    });

    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: 'User with this email already exists' 
      });
    }

    // Check username
    const existingUsername = await User.findOne({ 
      where: { username } 
    });

    if (existingUsername) {
      return res.status(400).json({ 
        success: false,
        message: 'Username already taken' 
      });
    }

    // Create user
    const user = await User.create({
      email,
      password,
      username
    });

    // Generate OTP
    const otp = generateOTP();
    const expiresAt = getOTPExpiry();

    await EmailOTP.create({
      userId: user.id,
      otp,
      expiresAt
    });

    // Send OTP email
    const emailSent = await sendOTPEmail(email, otp, username);

    const isDev = process.env.NODE_ENV !== 'production';
    const emailConfigured = process.env.EMAIL_USER && process.env.EMAIL_USER !== 'your_email@gmail.com';

    if (!emailSent && emailConfigured) {
      // Only fail hard if email IS configured but still failed to send
      await user.destroy();
      return res.status(500).json({ 
        success: false,
        message: 'Failed to send verification email. Please try again.' 
      });
    }

    const responseData = { email, username };
    // In dev mode without email configured, return OTP so it can be used directly
    if (isDev && !emailConfigured) {
      responseData.otp = otp;
      responseData.devNote = 'Email not configured — OTP returned directly for development';
    }

    res.status(201).json({
      success: true,
      message: isDev && !emailConfigured
        ? `Registration successful. DEV MODE: Your OTP is ${otp}`
        : 'Registration successful. Please check your email for OTP.',
      data: responseData
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Registration failed. Please try again.' 
    });
  }
};

// Verify OTP
export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    if (user.isVerified) {
      return res.status(400).json({ 
        success: false,
        message: 'Account already verified' 
      });
    }

    // Find OTP
    const otpRecord = await EmailOTP.findOne({
      where: {
        userId: user.id,
        otp,
        isUsed: false
      },
      order: [['createdAt', 'DESC']]
    });

    if (!otpRecord) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid OTP' 
      });
    }

    // Check expiry
    if (isOTPExpired(otpRecord.expiresAt)) {
      return res.status(400).json({ 
        success: false,
        message: 'OTP has expired. Please request a new one.' 
      });
    }

    // Mark OTP as used and verify user
    otpRecord.isUsed = true;
    await otpRecord.save();

    user.isVerified = true;
    await user.save();

    // Send welcome email
    await sendWelcomeEmail(email, user.username);

    // Generate tokens
    const token = generateToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    res.json({
      success: true,
      message: 'Email verified successfully',
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          isVerified: user.isVerified
        },
        token,
        refreshToken
      }
    });

  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Verification failed. Please try again.' 
    });
  }
};

// Resend OTP
export const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    if (user.isVerified) {
      return res.status(400).json({ 
        success: false,
        message: 'Account already verified' 
      });
    }

    // Generate new OTP
    const otp = generateOTP();
    const expiresAt = getOTPExpiry();

    await EmailOTP.create({
      userId: user.id,
      otp,
      expiresAt
    });

    // Send OTP email
    const emailSent = await sendOTPEmail(email, otp, user.username);

    const isDev = process.env.NODE_ENV !== 'production';
    const emailConfigured = process.env.EMAIL_USER && process.env.EMAIL_USER !== 'your_email@gmail.com';

    const responseData = {};
    if (isDev && !emailConfigured) {
      responseData.otp = otp;
    }

    res.json({
      success: true,
      message: isDev && !emailConfigured
        ? `New OTP generated. DEV MODE: ${otp}`
        : 'New OTP sent to your email',
      data: responseData
    });

  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to resend OTP. Please try again.' 
    });
  }
};

// Login — validate credentials and return JWT directly
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    if (!user.isVerified) {
      return res.status(403).json({ 
        success: false,
        message: 'Please verify your email before logging in.',
        requiresVerification: true,
        email: user.email
      });
    }

    const token = generateToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          avatar: user.avatar,
          rating: user.rating,
          role: user.role
        },
        token,
        refreshToken
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Login failed. Please try again.' 
    });
  }
};

// Login Step 2 — verify OTP and return JWT
export const loginVerifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const otpRecord = await EmailOTP.findOne({
      where: { userId: user.id, otp, isUsed: false },
      order: [['createdAt', 'DESC']]
    });

    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    if (isOTPExpired(otpRecord.expiresAt)) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please try logging in again.' });
    }

    otpRecord.isUsed = true;
    await otpRecord.save();

    const token = generateToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          avatar: user.avatar,
          rating: user.rating,
          role: user.role
        },
        token,
        refreshToken
      }
    });

  } catch (error) {
    console.error('Login OTP verify error:', error);
    res.status(500).json({ success: false, message: 'Verification failed. Please try again.' });
  }
};

// Get current user
export const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to get user data' 
    });
  }
};
