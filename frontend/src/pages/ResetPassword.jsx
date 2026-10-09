import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { authService } from '../services/authService';
import { Eye, EyeOff, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import '../index.css';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [message, setMessage] = useState('');
  
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!token) {
      setStatus('error');
      setMessage('Missing reset token. Please request a new password reset link.');
      return;
    }
    
    if (password.length < 6) {
      setStatus('error');
      setMessage('Password must be at least 6 characters long.');
      return;
    }
    
    if (password !== confirmPassword) {
      setStatus('error');
      setMessage('Passwords do not match.');
      return;
    }

    setStatus('loading');
    
    try {
      await authService.resetPassword(token, password);
      setStatus('success');
      setMessage('Your password has been successfully reset.');
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setStatus('error');
      setMessage(err.message || 'An error occurred. Please try again.');
    }
  };

  if (!token) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-page-bg)', padding: '24px' }}>
        <div style={{ width: '100%', maxWidth: '440px', backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-xl)', padding: '40px', boxShadow: 'var(--shadow-md)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
          <AlertCircle size={48} color="var(--color-error)" style={{ marginBottom: '16px' }} />
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: 'var(--color-text)' }}>Invalid Reset Link</h1>
          <p style={{ margin: '16px 0 24px', color: 'var(--color-text-secondary)', fontSize: '15px' }}>Your password reset link is missing or invalid. Please request a new one.</p>
          <Link to="/forgot-password" className="btn btn-primary" style={{ width: '100%', display: 'flex', justifyContent: 'center', textDecoration: 'none' }}>
            Request a new reset link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-page-bg)', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: '440px', backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-xl)', padding: '40px', boxShadow: 'var(--shadow-md)', border: '1px solid var(--color-border)' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: 'var(--color-text)' }}>Create new password</h1>
          <p style={{ margin: '8px 0 0', color: 'var(--color-text-muted)', fontSize: '15px' }}>Your new password must be different from previous used passwords.</p>
        </div>

        {status === 'error' && (
          <div style={{ backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', padding: '12px 16px', borderRadius: 'var(--radius-md)', fontSize: '14px', marginBottom: '24px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span>{message}</span>
              {(message.includes('expired') || message.includes('used') || message.includes('Invalid')) && (
                <Link to="/forgot-password" style={{ color: 'var(--color-error)', fontWeight: 600, textDecoration: 'underline' }}>
                  Request a new reset link
                </Link>
              )}
            </div>
          </div>
        )}

        {status === 'success' ? (
          <div style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', padding: '24px', borderRadius: 'var(--radius-md)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <CheckCircle2 size={48} />
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Password Reset!</h3>
            <p style={{ margin: 0, fontSize: '14px' }}>{message}</p>
            <p style={{ margin: '8px 0 0', fontSize: '13px', color: 'var(--color-text-muted)' }}>Redirecting to login...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: 'var(--color-text)' }}>New Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  className="input-soft"
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  placeholder="At least 6 characters" 
                  style={{ width: '100%', paddingLeft: '38px', paddingRight: '38px' }}
                  required
                  minLength={6}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: 0, display: 'flex' }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: 'var(--color-text)' }}>Confirm New Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  className="input-soft"
                  value={confirmPassword} 
                  onChange={(e) => setConfirmPassword(e.target.value)} 
                  placeholder="Confirm new password" 
                  style={{ width: '100%', paddingLeft: '38px' }}
                  required
                  minLength={6}
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '12px', justifyContent: 'center', fontSize: '15px', marginTop: '8px' }}
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
