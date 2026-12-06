import { useState } from 'react';
import { browserLocalPersistence, createUserWithEmailAndPassword, sendEmailVerification, setPersistence, updateProfile } from 'firebase/auth';
import { auth } from '../../Auth/firebase.js';

const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { label: 'One uppercase letter', test: (value) => /[A-Z]/.test(value) },
  { label: 'One lowercase letter', test: (value) => /[a-z]/.test(value) },
  { label: 'One number', test: (value) => /\d/.test(value) },
  { label: 'One special character', test: (value) => /[^A-Za-z0-9]/.test(value) },
];

function getAuthError(error) {
  switch (error?.code) {
    case 'auth/email-already-in-use':
      return 'An account already exists for this email. Sign in or use “Forgot password?”.';
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/weak-password':
      return 'Choose a stronger password that meets all the requirements below.';
    case 'auth/operation-not-allowed':
      return 'Account creation is not enabled yet. Please contact Orvantis for assistance.';
    case 'auth/network-request-failed':
      return 'We could not reach the account service. Check your connection and try again.';
    case 'auth/too-many-requests':
      return 'There have been too many attempts. Please wait a while and try again.';
    default:
      return 'We could not create your account. Please try again or contact Orvantis for assistance.';
  }
}

export default function AccountRequestForm({ WHO, investorType, setInvestorType, contactEmail, onAccountCreated }) {
  const [fields, setFields] = useState({ name: '', email: '', organization: '', password: '', confirmPassword: '', consent: false });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('');
  const [statusType, setStatusType] = useState('success');
  const [busy, setBusy] = useState(false);

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;
    setFields((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setStatus('');
  };

  const validate = () => {
    const nextErrors = {};
    const cleanName = fields.name.trim();
    const cleanEmail = fields.email.trim();

    if (cleanName.length < 2) nextErrors.name = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) nextErrors.email = 'Enter a valid email address.';
    if (!investorType) nextErrors.investorType = 'Select an investor type.';
    PASSWORD_RULES.forEach((rule) => {
      if (!rule.test(fields.password)) nextErrors.password = 'Your password does not meet all the requirements.';
    });
    if (fields.confirmPassword !== fields.password) nextErrors.confirmPassword = 'The passwords do not match.';
    if (!fields.consent) nextErrors.consent = 'Consent is required to submit this request.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submitAccountRequest = async (event) => {
    event.preventDefault();
    setStatus('');
    setStatusType('success');
    if (!validate()) return;

    setBusy(true);
    let userCredential;
    try {
      await setPersistence(auth, browserLocalPersistence);
      userCredential = await createUserWithEmailAndPassword(auth, fields.email.trim(), fields.password);
    } catch (error) {
      setErrors((current) => ({ ...current, form: getAuthError(error) }));
      setBusy(false);
      return;
    }

    try {
      await updateProfile(userCredential.user, { displayName: fields.name.trim() });
    } catch {
      // A display name is helpful but does not affect whether the account was created.
    }
    onAccountCreated?.(userCredential.user);

    let verificationSent = true;
    try {
      await sendEmailVerification(userCredential.user);
    } catch {
      verificationSent = false;
    }

    // Only profile and request fields are submitted; passwords are never sent to Netlify or email.
    const requestBody = new URLSearchParams({
      'form-name': 'account-request',
      name: fields.name.trim(),
      email: fields.email.trim(),
      organization: fields.organization.trim(),
      investor_type: investorType,
      consent: 'on',
    });

    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: requestBody.toString(),
      });

      if (!response.ok) throw new Error('Request form submission failed');
      setStatusType(verificationSent ? 'success' : 'warning');
      setStatus(`Your account has been created. ${verificationSent ? 'A verification link has been sent to your email.' : `We could not send a verification email; please contact ${contactEmail} before signing in.`} Your account request has been sent to our team.`);
      setFields({ name: '', email: '', organization: '', password: '', confirmPassword: '', consent: false });
      setInvestorType('');
    } catch {
      setStatusType('warning');
      setStatus(`Your Firebase account was created${verificationSent ? ' and a verification link was sent' : ''}, but we could not send your account request to the team. Please contact ${contactEmail} and include your name, email, organization, and investor type. Your password was not sent.`);
      setFields((current) => ({ ...current, password: '', confirmPassword: '' }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="login-form account-request-form" name="account-request" method="POST" data-netlify="true" data-netlify-honeypot="bot-field" noValidate onSubmit={submitAccountRequest}>
      <input type="hidden" name="form-name" value="account-request" />
      <input className="hp" name="bot-field" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="f">
        <label htmlFor="account-name">Full name</label>
        <input id="account-name" name="name" type="text" autoComplete="name" maxLength={100} value={fields.name} onChange={updateField} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'account-name-error' : undefined} />
        {errors.name && <span className="field-error" id="account-name-error">{errors.name}</span>}
      </div>
      <div className="f">
        <label htmlFor="account-email">Email address</label>
        <input id="account-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={254} value={fields.email} onChange={updateField} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'account-email-error' : undefined} />
        {errors.email && <span className="field-error" id="account-email-error">{errors.email}</span>}
      </div>
      <div className="f">
        <label htmlFor="account-organization">Organization <span className="optional-label">(optional)</span></label>
        <input id="account-organization" name="organization" type="text" autoComplete="organization" maxLength={120} value={fields.organization} onChange={updateField} />
      </div>
      <div className="f">
        <label htmlFor="account-investor-type">Investor type</label>
        <select id="account-investor-type" name="investor_type" value={investorType} onChange={(event) => { setInvestorType(event.target.value); setErrors((current) => ({ ...current, investorType: '' })); }} aria-invalid={Boolean(errors.investorType)} aria-describedby={errors.investorType ? 'account-investor-error' : undefined}>
          <option value="">Select an investor type</option>
          {WHO.map((item) => <option key={item.id} value={item.investorType}>{item.title}</option>)}
        </select>
        {errors.investorType && <span className="field-error" id="account-investor-error">{errors.investorType}</span>}
      </div>
      <div className="f">
        <label htmlFor="account-password">Create password</label>
        <input id="account-password" name="password" type="password" autoComplete="new-password" maxLength={128} value={fields.password} onChange={updateField} aria-invalid={Boolean(errors.password)} aria-describedby="password-requirements" />
        <ul className="password-requirements" id="password-requirements" aria-live="polite">
          {PASSWORD_RULES.map((rule) => <li key={rule.label} className={rule.test(fields.password) ? 'requirement-met' : ''}>{rule.label}</li>)}
        </ul>
        {errors.password && <span className="field-error">{errors.password}</span>}
      </div>
      <div className="f">
        <label htmlFor="account-confirm-password">Confirm password</label>
        <input id="account-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" maxLength={128} value={fields.confirmPassword} onChange={updateField} aria-invalid={Boolean(errors.confirmPassword)} aria-describedby={errors.confirmPassword ? 'account-confirm-error' : undefined} />
        {errors.confirmPassword && <span className="field-error" id="account-confirm-error">{errors.confirmPassword}</span>}
      </div>
      <div className="f">
        <label className="chk" htmlFor="account-consent">
          <input id="account-consent" name="consent" type="checkbox" checked={fields.consent} onChange={updateField} aria-invalid={Boolean(errors.consent)} />
          <span>I consent to Orvantis Financial Group using my details to respond to this request, in line with the Privacy Policy.</span>
        </label>
        {errors.consent && <span className="field-error">{errors.consent}</span>}
      </div>
      {errors.form && <p className="login-message login-error" role="alert">{errors.form}</p>}
      {status && <p className={`login-message ${statusType === 'warning' ? 'login-warning' : 'login-notice'}`} role="status">{status}</p>}
      <button className="btn login-submit" type="submit" disabled={busy}>
        {busy ? 'Creating account…' : 'Create account and submit request'}
      </button>
      <p className="login-security-note">Your password is used only by Firebase Authentication. It is never included in the account request sent to Orvantis.</p>
    </form>
  );
}
