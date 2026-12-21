import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import styles from './AuthModal.module.css';

export const AuthModal = ({ isOpen, onClose, initialRegister = false }) => {
  const { signIn, signUp } = useAuth();
  const [isRegister, setIsRegister] = useState(initialRegister);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [infoMsg, setInfoMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsRegister(initialRegister);
      setErrorMsg(null);
      setInfoMsg(null);
    }
  }, [isOpen, initialRegister]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);

    try {
      if (isRegister) {
        const { data, error } = await signUp(email, password);
        if (error) throw error;
        if (!data?.session) {
          setInfoMsg('Account created. Check your email to confirm before logging in.');
          return;
        }
      } else {
        const { error } = await signIn(email, password);
        if (error) throw error;
      }
      onClose();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setErrorMsg('Enter your email address above first, then click Forgot password.');
      return;
    }
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/?recovery=true`
      });
      if (error) throw error;
      setInfoMsg('Password reset link sent. Check your inbox (and spam folder).');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 className={styles.title} style={{ margin: 0, flex: 1 }}>
            {isRegister ? 'Sign Up' : 'Login'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              background: 'none',
              border: 'none',
              color: '#555555',
              fontSize: '18px',
              cursor: 'pointer',
              padding: '4px 6px'
            }}
          >
            ✕
          </button>
        </div>

        {errorMsg && <div className={styles.error}>{errorMsg}</div>}
        {infoMsg && (
          <div
            style={{
              backgroundColor: '#f0fdf4',
              color: '#166534',
              border: '1px solid #bbf7d0',
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '13px',
              marginBottom: '14px',
              textAlign: 'center'
            }}
          >
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputGroup}>
            <label htmlFor="auth-email" className={styles.label}>Email Address</label>
            <input
              id="auth-email"
              name="email"
              autoComplete="email"
              className={styles.input}
              type="email"
              placeholder="Enter your email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className={styles.inputGroup}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="auth-password" className={styles.label}>Password</label>
              {!isRegister && (
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={submitting}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#555555',
                    fontSize: '12px',
                    cursor: 'pointer',
                    padding: 0,
                    textDecoration: 'underline'
                  }}
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className={styles.passwordWrapper}>
              <input
                id="auth-password"
                name="password"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                className={styles.input}
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          <button type="submit" className={styles.submitBtn} disabled={submitting}>
            {submitting ? 'Please wait...' : (isRegister ? 'Sign Up' : 'Login')}
          </button>
        </form>

        <div className={styles.bottomLinkContainer}>
          <button
            type="button"
            className={styles.toggleBtn}
            onClick={() => {
              setIsRegister(!isRegister);
              setErrorMsg(null);
              setInfoMsg(null);
            }}
          >
            {isRegister ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>
    </div>
  );
};