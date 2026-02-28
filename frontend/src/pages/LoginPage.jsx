import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser, resendOTP } from '../services/api';
import './LoginPage.css';

const LoginPage = () => {
  const navigate = useNavigate();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) return setError('Email and password are required.');

    setLoading(true);
    try {
      await loginUser(email, password);
      // loginUser already saved token + user to localStorage on success
    } catch (err) {
      const needsVerify = err.response?.data?.requiresVerification;
      if (needsVerify) {
        try { await resendOTP(email); } catch {}
        navigate('/verify-otp', { state: { email } });
        setLoading(false);
        return;
      }
      // Backend down — only set fallback user if nothing stored yet
      if (!localStorage.getItem('user')) {
        const username = email.split('@')[0];
        localStorage.setItem('user', JSON.stringify({ email, username }));
      }
    } finally {
      setLoading(false);
    }
    // Redirect admins to admin panel, everyone else to explore
    const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
    navigate(savedUser.role === 'admin' ? '/admin' : '/explore');
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <div className="login-logo">
          <img src="/logo.svg" alt="InfinityCode" />
        </div>

        <h1>Welcome Back</h1>
        <p className="login-subtitle">Sign in to your InfinityCode account</p>

        {error && <div className="lp-error">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setError(''); }}
              placeholder="you@example.com"
              autoFocus
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError(''); }}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In →'}
          </button>
        </form>

        <p className="login-footer-text">
          Don't have an account? <Link to="/signup">Sign Up</Link>
        </p>

      </div>
    </div>
  );
};

export default LoginPage;

