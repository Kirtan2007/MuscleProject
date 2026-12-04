import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import styles from './AuthModal.module.css';

export const AuthModal = ({ isOpen, onClose, initialRegister = false }) => {
  const { signIn, signUp } = useAuth();
  const [isRegister, setIsRegister] = useState(initialRegister);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsRegister(initialRegister);
      setErrorMsg(null);
    }
  }, [isOpen, initialRegister]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const { error } = isRegister
        ? await signUp(email, password)
        : await signIn(email, password);

      if (error) throw error;
      onClose();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <h2 className={styles.title}>{isRegister ? 'Sign Up' : 'Login'}</h2>

        {errorMsg && <div className={styles.error}>{errorMsg}</div>}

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
            <label htmlFor="auth-password" className={styles.label}>Password</label>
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
            }}
          >
            {isRegister ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>
    </div>
  );
};