import { useTranslation } from 'react-i18next'
const ADMIN_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'loans', label: 'Loan applications' },
  { id: 'users', label: 'User management' },
  { id: 'profile', label: 'Admin profile' },
  { id: 'security', label: 'Security' },
]

function SectionIcon({ name }) {
  if (name === 'overview') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1" /><rect x="13.5" y="3.5" width="7" height="7" rx="1" /><rect x="3.5" y="13.5" width="7" height="7" rx="1" /><rect x="13.5" y="13.5" width="7" height="7" rx="1" /></svg>
  }
  if (name === 'profile') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M4.5 20c.7-3.6 3.2-5.5 7.5-5.5s6.8 1.9 7.5 5.5" /></svg>
  }
  if (name === 'loans') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5h9l5 5V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3.5Z" /><path d="M14 3.5v5h5M8 13h8M8 16.5h8" /></svg>
  }
  if (name === 'users') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.25" /><path d="M2.75 20c.5-3.2 2.6-5 6.25-5s5.75 1.8 6.25 5M16 5.25a3.25 3.25 0 0 1 0 6.25M17 15c2.4.5 3.75 2.15 4.25 5" /></svg>
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 19 6v5.5c0 4.4-2.7 7.6-7 9.5-4.3-1.9-7-5.1-7-9.5V6l7-3Z" /><path d="m9 12 2 2 4-4" /></svg>
}

export default function AdminSideBar({ activeSection, onNavigate }) {
  const { t } = useTranslation()
  return (
    <aside className="admin-sidebar" aria-label="Administrator navigation">
      <p className="admin-sidebar-heading">ADMINISTRATION</p>
      <nav className="admin-sidebar-nav" aria-label="Admin portal sections">
        {ADMIN_SECTIONS.map((section) => (
          <button
            key={section.id}
            type="button"
            className={`admin-sidebar-link${activeSection === section.id ? ' active' : ''}`}
            aria-current={activeSection === section.id ? 'page' : undefined}
            onClick={() => onNavigate(section.id)}
          >
            <span className="admin-sidebar-icon"><SectionIcon name={section.id} /></span>
            <span>{t(section.label)}</span>
          </button>
        ))}
      </nav>
    </aside>
  )
}
