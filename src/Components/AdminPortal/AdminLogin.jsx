import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../Auth/firebase.js'
import PasswordInput from '../Basics/PasswordInput.jsx'

const ADMIN_EMAIL = 'egomajoy0@gmail.com'

function authErrorMessage(error) {
  if (error?.code === 'auth/invalid-credential' || error?.code === 'auth/user-not-found' || error?.code === 'auth/wrong-password') {
    return 'The email or password is incorrect.'
  }
  if (error?.code === 'auth/too-many-requests') return 'Too many attempts. Wait a few minutes and try again.'
  if (error?.code === 'auth/network-request-failed') return 'Unable to connect. Check your internet connection and try again.'
  return 'Unable to sign in to the admin portal. Please try again.'
}

export default function AdminLogin({ user, adminCheckReady, adminAccess }) {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
      const adminRecord = await getDoc(doc(db, 'admins', credential.user.uid))
      if (!adminRecord.exists() || adminRecord.data().active !== true) {
        if (credential.user.email?.toLowerCase() === ADMIN_EMAIL) {
          window.location.hash = '#admin-register'
          return
        }
        await signOut(auth)
        setError('This account is not authorized for administrator access.')
        return
      }
      window.location.hash = '#adminmain'
    } catch (signInError) {
      setError(authErrorMessage(signInError))
    } finally {
      setBusy(false)
    }
  }

  if (user && !adminCheckReady) {
    return <main className="admin-login-page" role="status">Checking administrator access…</main>
  }

  if (user && adminAccess) {
    return <main className="admin-login-page" role="status">Opening the admin portal…</main>
  }

  return (
    <main className="admin-login-page">
      <a className="admin-login-brand" href="#home">ORVANTIS <span>ADMIN ACCESS</span></a>
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <span className="client-page-kicker">Restricted area</span>
        <h1 id="admin-login-title">Admin sign in</h1>
        <p>Sign in with an account authorized for the administrator portal.</p>
        <form className="admin-login-form" onSubmit={handleSubmit}>
          <label htmlFor="admin-email">{t("Email address")}</label>
          <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
          <label htmlFor="admin-password">{t("Password")}</label>
          <PasswordInput id="admin-password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          {error && <p className="login-message login-error" role="alert">{error}</p>}
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in to admin portal'}</button>
        </form>
        <a className="admin-login-return" href="#home">Return to the website</a>
         {/*<a className="admin-login-register" href="#admin-register">Request admin registration</a>*/} 
      </section>
    </main>
  )
}
