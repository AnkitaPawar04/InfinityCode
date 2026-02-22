import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { verifyOTP, resendOTP } from '../services/api';
import './VerifyOTPPage.css';

const VerifyOTPPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;
  const devOtp = location.state?.devOtp;
  const offline = location.state?.offline;

  const [otp, setOtp] = useState(
    devOtp ? devOtp.toString().split('').slice(0, 6) : ['', '', '', '', '', '']
  );
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(
    devOtp
      ? offline
        ? `OTP sent! Use code: ${devOtp}`
        : `Dev mode: OTP auto-filled — ${devOtp}`
      : ''
  );
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  useEffect(() => {
    // Redirect if no email is provided
    if (!email) {
      navigate('/signup');
    }
  }, [email, navigate]);

  const handleChange = (index, value) => {
    // Only allow numbers
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError('');

    // Auto-focus next input
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`).focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    if (!/^\d+$/.test(pastedData)) return;

    const newOtp = [...otp];
    for (let i = 0; i < pastedData.length; i++) {
      newOtp[i] = pastedData[i];
    }
    setOtp(newOtp);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const otpString = otp.join('');

    if (otpString.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    setLoading(true);

    try {
      const response = await verifyOTP(email, otpString);
      // response = { success, message, data: { user, token, refreshToken } }
      // api.js already stored token; ensure user is also stored
      const userData = response?.data?.user;
      if (userData) {
        localStorage.setItem('user', JSON.stringify(userData));
      }
      setSuccess('Account verified! Please log in.');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      // Network / backend down — accept mock OTP offline
      if (!err.response && offline && otpString === (devOtp ? devOtp.toString() : '123456')) {
        const pending = JSON.parse(sessionStorage.getItem('pendingUser') || '{}');
        const mockUser = {
          username: pending.username || email.split('@')[0],
          email: pending.email || email,
        };
        localStorage.setItem('token', 'offline-token');
        localStorage.setItem('user', JSON.stringify(mockUser));
        sessionStorage.removeItem('pendingUser');
        setSuccess('Account created! Please log in.');
        setTimeout(() => navigate('/login'), 1500);
        return;
      }
      if (!err.response && offline) {
        setError('Incorrect OTP. Please enter the code shown above.');
      } else {
        setError(err.error || 'Verification failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setSuccess('');
    setResendLoading(true);

    try {
      await resendOTP(email);
      setSuccess('New OTP sent to your email!');
      setOtp(['', '', '', '', '', '']);
    } catch (err) {
      if (!err.response && offline) {
        setSuccess(`New OTP: ${devOtp || '123456'}`);
        setOtp((devOtp || '123456').toString().split('').slice(0, 6));
      } else {
        setError(err.error || 'Failed to resend OTP. Please try again.');
      }
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="verify-otp-container">
      <div className="verify-otp-card">
        <h1>Verify Your Email</h1>
        <p className="verify-subtitle">
          We've sent a 6-digit code to <strong>{email}</strong>
        </p>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit} className="otp-form">
          <div className="otp-inputs" onPaste={handlePaste}>
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                type="text"
                maxLength="1"
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="otp-input"
                autoFocus={index === 0}
              />
            ))}
          </div>

          <button type="submit" className="verify-button" disabled={loading}>
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>

        <div className="resend-section">
          <p>Didn't receive the code?</p>
          <button
            type="button"
            onClick={handleResend}
            className="resend-button"
            disabled={resendLoading}
          >
            {resendLoading ? 'Sending...' : 'Resend OTP'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate('/signup')}
          className="back-button"
        >
          ← Back to Signup
        </button>
      </div>
    </div>
  );
};

export default VerifyOTPPage;
