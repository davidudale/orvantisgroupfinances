import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { createUserWithEmailAndPassword, reload, sendEmailVerification, updateProfile } from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '../Auth/firebase.js'
import PasswordInput from '../Basics/PasswordInput.jsx'

const ADMIN_EMAIL = 'egomajoy0@gmail.com'

function registrationErrorMessage(error) {
  if (error?.code === 'auth/email-already-in-use') return 'An account already exists for this email. Sign in to that account, then continue registration.'
  if (error?.code === 'auth/invalid-email') return 'The designated admin email is not valid.'
  if (error?.code === 'auth/weak-password') return 'Choose a password with at least 6 characters.'
  if (error?.code === 'permission-denied') return 'Admin activation was rejected. Verify the designated email address and confirm it has been verified.'
  return 'Unable to complete admin registration. Please try again.'
}

export default function AdminRegistration({ user }) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [activated, setActivated] = useState(false)

  const verifyAndActivate = async (account) => {
    if (account.email?.toLowerCase() !== ADMIN_EMAIL) {
      setError(`Admin registration is limited to ${ADMIN_EMAIL}.`)
      return
    }
    await reload(account)
    if (!account.emailVerified) {
      setError('Verify your email from the message, then return here and select “I have verified my email”.')
      return
    }
    const adminRef = doc(db, 'admins', account.uid)
    const existing = await getDoc(adminRef)
    if (!existing.exists()) {
      await setDoc(adminRef, {
        active: true,
        email: ADMIN_EMAIL,
        createdAt: serverTimestamp(),
      })
    } else if (existing.data().active !== true) {
      throw new Error('An inactive admin record already exists. Contact the project administrator.')
    }
    await setDoc(doc(db, 'users', account.uid), {
      uid: account.uid,
      fullName: account.displayName || 'Administrator',
      email: ADMIN_EMAIL,
      role: 'admin',
      updatedAt: serverTimestamp(),
    }, { merge: true })
    await account.getIdToken(true)
    setActivated(true)
    setMessage('Administrator privileges are active. You can now open the admin portal.')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    try {
      if (user) {
        await verifyAndActivate(user)
      } else {
        if (password.length < 6) {
          setError('Choose a password with at least 6 characters.')
          return
        }
        if (password !== confirmPassword) {
          setError('Passwords do not match.')
          return
        }
        const credential = await createUserWithEmailAndPassword(auth, ADMIN_EMAIL, password)
        if (name.trim()) {
          try { await updateProfile(credential.user, { displayName: name.trim() }) } catch { /* Name is optional profile metadata. */ }
        }
        await setDoc(doc(db, 'users', credential.user.uid), {
          uid: credential.user.uid,
          fullName: name.trim() || credential.user.displayName || 'Administrator',
          email: ADMIN_EMAIL,
          role: 'client',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }, { merge: true })
        await sendEmailVerification(credential.user)
        setMessage(`A verification email was sent to ${ADMIN_EMAIL}. Verify it, then return to this page to activate administrator access.`)
      }
    } catch (submitError) {
      setError(submitError?.message?.startsWith('An inactive admin record') ? submitError.message : registrationErrorMessage(submitError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="admin-login-page">
      <a className="admin-login-brand" href="#home">ORVANTIS <span>ADMIN ACCESS</span></a>
      <section className="admin-login-card" aria-labelledby="admin-register-title">
        <span className="client-page-kicker">Restricted area</span>
        <h1 id="admin-register-title">Admin registration</h1>
        {activated ? (
          <div className="admin-registration-status" role="status">
            <h2>Admin account activated</h2>
            <p>{message}</p>
            <a className="btn" href="#adminmain">Open admin portal</a>
          </div>
        ) : user ? (
          <>
            <p>Register administrator access for the designated account, {ADMIN_EMAIL}.</p>
            {user.email?.toLowerCase() !== ADMIN_EMAIL ? (
              <p className="login-message login-error" role="alert">Sign out of {user.email} and create or sign in to the designated admin account.</p>
            ) : !user.emailVerified ? (
              <>
                <p>A verification email must be confirmed before this account can receive admin privileges.</p>
                {message && <p className="login-message login-notice" role="status">{message}</p>}
                <div className="admin-login-form">
                  <button className="btn" type="button" disabled={busy} onClick={async () => {
                    setBusy(true); setError(''); setMessage('')
                    try { await sendEmailVerification(user); setMessage(`A verification email was sent to ${ADMIN_EMAIL}.`) }
                    catch (sendError) { setError(registrationErrorMessage(sendError)) }
                    finally { setBusy(false) }
                  }}>{busy ? 'Sending…' : 'Resend verification email'}</button>
                  <button className="btn" type="button" disabled={busy} onClick={handleSubmit}>{busy ? 'Checking…' : 'I have verified my email'}</button>
                </div>
              </>
            ) : (
              <form className="admin-login-form" onSubmit={handleSubmit}>
                <p>Your email is verified. Continue to activate administrator privileges.</p>
                {error && <p className="login-message login-error" role="alert">{error}</p>}
                <button className="btn" type="submit" disabled={busy}>{busy ? 'Activating…' : 'Activate admin privileges'}</button>
              </form>
            )}
          </>
        ) : (
          <>
            <p>This registration is restricted to the designated admin email. Verify mailbox ownership before administrator access is activated.</p>
            <form className="admin-login-form" onSubmit={handleSubmit}>
              <label htmlFor="admin-register-name">{t("Full name")}</label>
              <input id="admin-register-name" type="text" autoComplete="name" maxLength="100" value={name} onChange={(event) => setName(event.target.value)} />
              <label htmlFor="admin-register-email">Admin email address</label>
              <input id="admin-register-email" type="email" value={ADMIN_EMAIL} readOnly />
              <label htmlFor="admin-register-password">{t("Password")}</label>
              <PasswordInput id="admin-register-password" autoComplete="new-password" required minLength="6" value={password} onChange={(event) => setPassword(event.target.value)} />
              <label htmlFor="admin-register-confirm">Confirm password</label>
              <PasswordInput id="admin-register-confirm" autoComplete="new-password" required minLength="6" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
              {error && <p className="login-message login-error" role="alert">{error}</p>}
              {message && <p className="login-message login-notice" role="status">{message}</p>}
              <button className="btn" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create admin account'}</button>
            </form>
          </>
        )}
        <a className="admin-login-return" href="#admin-login">Admin sign in</a>
        <a className="admin-login-register" href="#home">Return to the website</a>
      </section>
    </main>
  )
}
