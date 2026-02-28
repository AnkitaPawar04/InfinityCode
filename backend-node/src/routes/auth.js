import express from 'express';
import { 
  register, 
  login, 
  loginVerifyOTP,
  verifyOTP, 
  resendOTP, 
  getMe 
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { 
  registerValidation, 
  loginValidation, 
  otpValidation, 
  validate 
} from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);
router.post('/login/verify-otp', otpValidation, validate, loginVerifyOTP);
router.post('/verify-otp', otpValidation, validate, verifyOTP);
router.post('/resend-otp', validate, resendOTP);

// Protected routes
router.get('/me', authenticate, getMe);

export default router;
