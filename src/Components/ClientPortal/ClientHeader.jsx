import { useTranslation } from 'react-i18next'
import LanguagePicker from '../../i18n/LanguagePicker.jsx'
const SECTION_LABELS = {
  overview: 'Overview',
  loans: 'Loan applications',
  documents: 'Documents',
  support: 'Support',
  profile: 'My Profile',
}

export default function ClientHeader({ user, activeSection, signingOut = false, onSignOut }) {
  const { t } = useTranslation()
  const displayName = user?.displayName?.trim() || user?.email || 'Client'
  const initials = displayName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()

  return (
    <header className="client-portal-header">
      <div className="client-header-brand-area">
        <a className="client-portal-brand" href="#home" aria-label="Orvantis Financial Group home">
          
          <span className="client-brand-wordmark">ORVANTIS<span>{t("Client Portal")}</span></span>
        </a>
        <span className="client-header-divider" aria-hidden="true" />
        <p className="client-header-current-section" aria-live="polite">{t(SECTION_LABELS[activeSection] || 'Client Portal')}</p>
      </div>
      <div className="client-portal-account">
        <LanguagePicker />
        <div className="client-header-identity">
          <span className="client-header-avatar" aria-hidden="true">{initials || 'C'}</span>
          <span className="client-header-user-copy">
            <strong>{displayName}</strong>
            {user?.displayName && user?.email && <small>{user.email}</small>}
          </span>
        </div>
        <span className="client-header-session"><span aria-hidden="true" /> Signed in</span>
        <button className="client-header-signout" type="button" onClick={onSignOut} disabled={signingOut}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3M13 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" /></svg>
          <span>{signingOut ? 'Signing out…' : t('Log out')}</span>
        </button>
      </div>
    </header>
  )
}
