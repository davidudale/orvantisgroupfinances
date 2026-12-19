import { useTranslation } from 'react-i18next'
import LanguagePicker from '../../i18n/LanguagePicker.jsx'
const SECTION_LABELS = {
  overview: 'Overview',
  loans: 'Loan applications',
  users: 'User management',
  profile: 'Admin profile',
  security: 'Security',
}

const AdminHeader = ({ user, activeSection, onSignOut }) => {
  const { t } = useTranslation()
  const displayName = user?.displayName?.trim() || user?.email || 'Administrator'
  const initials = displayName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()

  return (
    <header className="admin-portal-header">
      <div className="admin-header-brand-area">
        <a className="admin-portal-brand" href="#home" aria-label="Orvantis home">
          
          <span className="admin-brand-wordmark">ORVANTIS<span>{t("Admin Portal")}</span></span>
        </a>
        <span className="admin-header-divider" aria-hidden="true" />
        <p className="admin-header-current-section" aria-live="polite">{t(SECTION_LABELS[activeSection] || 'Administration')}</p>
      </div>
      <div className="admin-portal-account">
        <LanguagePicker />
        <div className="admin-header-identity">
          <span className="admin-header-avatar" aria-hidden="true">{initials || 'A'}</span>
          <span className="admin-header-user-copy">
            <strong>{displayName}</strong>
            {user?.displayName && user?.email && <small>{user.email}</small>}
          </span>
        </div>
        <span className="admin-header-access" title="Administrator session is active">
          <span aria-hidden="true" /> Admin
        </span>
        <button type="button" className="admin-header-signout" onClick={onSignOut}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3M13 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" /></svg>
          <span>{t("Log out")}</span>
        </button>
      </div>
    </header>
  )
}

export default AdminHeader
