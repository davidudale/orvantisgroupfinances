import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import ClientHeader from './ClientHeader.jsx'
import ClientSidebar from './ClientSidebar.jsx'
import LoanApplications from './LoanApplications.jsx'
import ClientOverview from './ClientOverview.jsx'

const ClientMain = ({ user, onSignOut }) => {
  const { t } = useTranslation()
  const [activeSection, setActiveSection] = useState('overview')
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')

  const handleSignOut = async () => {
    setSigningOut(true)
    setSignOutError('')
    try {
      await onSignOut()
    } catch {
      setSignOutError('Unable to sign out. Please try again.')
      setSigningOut(false)
    }
  }

  const renderSection = () => {
    if (activeSection === 'profile') {
      return (
        <>
          <span className="client-page-kicker">Account</span>
          <h1>{t("My Profile")}</h1>
          <p className="client-page-intro">Your account details associated with this sign-in.</p>
          <dl className="client-profile-details">
            <div><dt>{t("Full name")}</dt><dd>{user.displayName || 'Not provided'}</dd></div>
            <div><dt>{t("Email address")}</dt><dd>{user.email || 'Not provided'}</dd></div>
            <div><dt>Email verification</dt><dd>{user.emailVerified ? 'Verified' : 'Not verified'}</dd></div>
            <div><dt>Account created</dt><dd>{user.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : '—'}</dd></div>
          </dl>
        </>
      )
    }

    if (activeSection === 'documents') {
      return (
        <>
          <span className="client-page-kicker">{t("Resources")}</span>
          <h1>{t("Documents")}</h1>
          <div className="client-empty-state">
            <span aria-hidden="true">▤</span>
            <h2>No documents yet</h2>
            <p>Your statements and account documents will appear here when they are available.</p>
          </div>
        </>
      )
    }

    if (activeSection === 'support') {
      return (
        <>
          <span className="client-page-kicker">We’re here to help</span>
          <h1>{t("Support")}</h1>
          <p className="client-page-intro">For help with your account or access, send our team a message.</p>
          <a className="client-support-link" href="#enquiries">Contact Orvantis Support</a>
        </>
      )
    }
    if (activeSection === 'loans') {
      return <LoanApplications user={user} />
    }

    return <ClientOverview user={user} />
  }

  return (
    <main className="client-portal">
      <ClientHeader user={user} activeSection={activeSection} signingOut={signingOut} onSignOut={handleSignOut} />
      <div className="client-portal-layout">
        <ClientSidebar activeSection={activeSection} onNavigate={setActiveSection} />
        <section className="client-portal-content" aria-live="polite">
          {signOutError && <p className="login-message login-error" role="alert">{signOutError}</p>}
          {renderSection()}
        </section>
      </div>
    </main>
  )
}

export default ClientMain
