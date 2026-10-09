import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { Mail, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import '../index.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [message, setMessage] = useState('');
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    
    try {
      const response = await authService.requestPasswordReset(email);
      if (response.devResetLink) window.lastDevResetLink = response.devResetLink;
      setStatus('success');
      setMessage(response.message);
    } catch (err) {
      setStatus('error');
      setMessage(err.message || 'An error occurred. Please try again.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-page-bg)', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: '440px', backgroundColor: 'var(--color-card-bg)', borderRadius: 'var(--radius-xl)', padding: '40px', boxShadow: 'var(--shadow-md)', border: '1px solid var(--color-border)' }}>
        
        <div style={{ marginBottom: '32px' }}>
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: '14px', marginBottom: '16px' }} className="row-hover">
            <ArrowLeft size={16} /> Back to login
          </Link>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: 'var(--color-text)' }}>Reset Password</h1>
          <p style={{ margin: '8px 0 0', color: 'var(--color-text-muted)', fontSize: '15px' }}>Enter your email and we'll send you instructions to reset your password.</p>
        </div>

        {status === 'error' && (
          <div style={{ backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', padding: '12px 16px', borderRadius: 'var(--radius-md)', fontSize: '14px', marginBottom: '24px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{message}</span>
          </div>
        )}

        {status === 'success' ? (
          <div style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', padding: '24px', borderRadius: 'var(--radius-md)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <CheckCircle2 size={48} />
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Check your inbox</h3>
            <p style={{ margin: 0, fontSize: '14px' }}>{message}</p>
            
            {/* DEVELOPMENT ONLY BLOCK */}
            {window.lastDevResetLink && (
              <div style={{ marginTop: '16px', padding: '12px', border: '1px dashed var(--color-primary)', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-card-bg)', fontSize: '12px' }}>
                <p style={{ margin: '0 0 8px 0', fontWeight: 600, color: 'var(--color-text-muted)' }}>[DEV ONLY] Simulated Email Delivery:</p>
                <a href={window.lastDevResetLink} style={{ color: 'var(--color-primary)', wordBreak: 'break-all' }}>{window.lastDevResetLink}</a>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: 'var(--color-text)' }}>Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                <input 
                  type="email" 
                  className="input-soft"
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  placeholder="Enter your email" 
                  style={{ width: '100%', paddingLeft: '38px' }}
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '12px', justifyContent: 'center', fontSize: '15px', marginTop: '8px' }}
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Sending...' : 'Send Reset Instructions'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
