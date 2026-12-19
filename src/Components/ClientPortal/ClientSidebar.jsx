import { useTranslation } from 'react-i18next'
const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: '◫' },
  { id: 'profile', label: 'My Profile', icon: '○' },
  { id: 'documents', label: 'Documents', icon: '▤' },
  { id: 'support', label: 'Support', icon: '?' },
  { id: 'loans', label: 'Loan Services', icon: '' },
  { id: 'asset-management', label: 'Asset Management', icon: '' },
  { id: 'private-equity', label: 'Private Equity', icon: '' },
  { id: 'wealth-management', label: 'Wealth Management', icon: '' },
  { id: 'financial-advisory', label: 'Financial Advisory', icon: '' },
  { id: 'capital-partners', label: 'Capital Partners', icon: '' },

];



export default function ClientSidebar({ activeSection, onNavigate }) {
  const { t } = useTranslation()
  return (
    <aside className="client-sidebar" aria-label="Client portal sidebar">
      <p className="client-sidebar-heading">YOUR PORTAL</p>
      <nav className="client-sidebar-nav" aria-label="Client portal navigation">
        {SECTIONS.map((section) => (
          <button
            className={`client-sidebar-link${activeSection === section.id ? ' active' : ''}`}
            type="button"
            key={section.id}
            aria-current={activeSection === section.id ? 'page' : undefined}
            onClick={() => onNavigate(section.id)}
          >
            <span className="client-sidebar-icon" aria-hidden="true">{section.icon}</span>
            <span>{t(section.label)}</span>
          </button>
        ))}
      </nav>
      
    </aside>
  );
}
