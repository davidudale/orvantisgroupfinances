import { useTranslation } from 'react-i18next'
import Copy from '../../../i18n/Copy.jsx'
import { useEffect, useState } from 'react';
import {
  browserLocalPersistence,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../../Auth/firebase.js';
import PasswordInput from '../../Basics/PasswordInput.jsx';

function authErrorMessage(error) {
  switch (error?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'The email or password is incorrect. Check your details and try again.';
    case 'auth/too-many-requests':
      return 'There have been too many attempts. Please wait a while and try again.';
    case 'auth/network-request-failed':
      return 'We could not reach the sign-in service. Check your connection and try again.';
    case 'auth/user-disabled':
      return 'This account is currently disabled. Contact Orvantis for help.';
    case 'auth/operation-not-allowed':
      return 'Email and password sign-in is not enabled for this portal yet.';
    default:
      return 'We could not sign you in. Please try again or contact Orvantis for assistance.';
  }
}

export default function ClientLogin({ children }) {
  const { t } = useTranslation()
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => onAuthStateChanged(auth, (currentUser) => {
    setUser(currentUser);
    setCheckingSession(false);
  }), []);

  const handleSignIn = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await setPersistence(auth, browserLocalPersistence);
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword('');
      window.location.hash = '#clientmain';
    } catch (signInError) {
      setError(authErrorMessage(signInError));
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordReset = async () => {
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Enter your email address above, then select “Forgot password?”.');
      return;
    }
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setNotice('If an account exists for that email, a password reset link has been sent.');
    } catch (resetError) {
      setError(authErrorMessage(resetError));
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await signOut(auth);
      setNotice('You have been signed out.');
    } catch (signOutError) {
      setError(authErrorMessage(signOutError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="login-section">
      <div className="wrap login-layout">
        <div className="login-card login-card-primary">
          <span className="login-kicker">{t("Client Portal")}</span>
          <h2>{user ? 'You’re signed in' : t('Welcome back')}</h2>
          <p className="login-intro">
            <Copy>{user
              ? 'Your Orvantis account is authenticated.'
              : 'Sign in securely to access your Orvantis account.'}</Copy>
          </p>

          {checkingSession ? (
            <p className="login-status" role="status"><Copy>{"Checking your session…"}</Copy></p>
          ) : user ? (
            <div className="login-authenticated">
              <p className="login-user-email">{user.email}</p>
              <p className="login-portal-note"><Copy>{"Your Orvantis client portal is ready."}</Copy></p>
              <button className="btn" type="button" onClick={() => { window.location.hash = '#clientmain'; }}>
                <Copy>{"Open Portal"}</Copy>
              </button>
              <button className="btn" type="button" onClick={handleSignOut} disabled={busy}>
                {busy ? 'Signing out…' : t('Log out')}
              </button>
            </div>
          ) : (
            <form className="login-form" onSubmit={handleSignIn}>
              <div className="f">
                <label htmlFor="client-login-email">{t("Email address")}</label>
                <input
                  id="client-login-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  inputMode="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
              <div className="f">
                <label htmlFor="client-login-password">{t("Password")}</label>
                <PasswordInput
                  id="client-login-password"
                  name="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>
              <button className="login-forgot" type="button" onClick={handlePasswordReset} disabled={busy}>
                <Copy>{"Forgot password?"}</Copy>
              </button>
              {error && <p className="login-message login-error" role="alert">{error}</p>}
              {notice && <p className="login-message login-notice" role="status">{notice}</p>}
              <button className="btn login-submit" type="submit" disabled={busy}>
                {busy ? 'Signing in…' : t('Login')}
              </button>
              <p className="login-security-note"><Copy>{"Your password is sent securely is never emailed to Orvantis."}</Copy></p>
            </form>
          )}
          {user && (error || notice) && (
            <p className={`login-message ${error ? 'login-error' : 'login-notice'}`} role={error ? 'alert' : 'status'}>
              {error || notice}
            </p>
          )}
        </div>

        <aside className="login-card login-card-secondary">{children}</aside>
      </div>
    </section>
  );
}
