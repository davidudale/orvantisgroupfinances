import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import AdminSideBar from './AdminSideBar.jsx'
import AdminLoanApplications from './AdminLoanApplications.jsx'
import AdminOverview from './AdminOverview.jsx'
import AdminUsers from './AdminUsers.jsx'
import AdminHeader from './AdminHeader.jsx'

export default function AdminMain({ user, onSignOut }) {
  const { t } = useTranslation()
  const [activeSection, setActiveSection] = useState('overview')

  const renderSection = () => {
    if (activeSection === 'overview') return <AdminOverview onViewApplications={() => setActiveSection('loans')} />
    if (activeSection === 'loans') return <AdminLoanApplications />
    if (activeSection === 'users') return <AdminUsers />

    if (activeSection === 'profile') {
      return (
        <>
          <span className="client-page-kicker">Administrator account</span>
          <h1 id="admin-title">{t("Admin profile")}</h1>
          <p className="client-page-intro">Account details for the active administrator session.</p>
          <dl className="client-profile-details admin-profile-details">
            <div><dt>{t("Full name")}</dt><dd>{user.displayName || 'Not provided'}</dd></div>
            <div><dt>{t("Email address")}</dt><dd>{user.email || 'Not provided'}</dd></div>
            <div><dt>Email verification</dt><dd>{user.emailVerified ? 'Verified' : 'Not verified'}</dd></div>
            <div><dt>Account created</dt><dd>{user.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : '—'}</dd></div>
          </dl>
        </>
      )
    }

    if (activeSection === 'security') {
      return (
        <>
          <span className="client-page-kicker">Account protection</span>
          <h1 id="admin-title">{t("Security")}</h1>
          <p className="client-page-intro">Administrator access is restricted to the verified account in the admin registry.</p>
          <div className="admin-access-card">
            <h2>Admin access is active</h2>
            <p>Keep your sign-in credentials private and log out when you finish using this device.</p>
          </div>
        </>
      )
    }

  return (
      <>
        <span className="client-page-kicker">Restricted area</span>
        <h1 id="admin-title">Admin overview</h1>
        <p className="client-page-intro">Administrator access is active for {user.email || 'this account'}.</p>
        <div className="admin-access-card">
          <h2>Administrator session verified</h2>
          <p>This portal is available only to accounts listed in the protected administrator registry.</p>
        </div>
      </>
    )
  }

  return (
    <main className="admin-portal">
      <AdminHeader user={user} activeSection={activeSection} onSignOut={onSignOut} />
      <div className="admin-portal-layout">
        <AdminSideBar activeSection={activeSection} onNavigate={setActiveSection} />
        <section className="admin-portal-content" aria-live="polite" aria-labelledby="admin-title">
          {renderSection()}
        </section>
      </div>
    </main>
  )
}
