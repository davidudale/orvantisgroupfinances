import { useTranslation } from 'react-i18next'
import LanguagePicker from '../../../i18n/LanguagePicker.jsx'
export default function Header({
  MAIN_NAV,
  NAV_CHILD_LABELS,
  NAV_NESTED_CHILDREN = {},
  activeView,
  go,
  showMobileMenu,
  setShowMobileMenu,
  regionLabel,
  setShowRegionDialog,
currentUser,
onSignOut,
signingOut,
authActionError,
}) {
  const { t } = useTranslation()
  const renderNavItems = () => MAIN_NAV.map((item) => {
    const childItems = (item.dropdown || item.sub || []).filter((id) => id !== item.id);
    const hasDropdown = childItems.length > 0;
    const activeNestedChild = childItems.some((id) => NAV_NESTED_CHILDREN[id]?.some((nestedItem) => nestedItem.id === activeView));

    return (
      <li className={hasDropdown ? 'has-dropdown' : undefined} key={item.id}>
        <a
          href={`#${item.id}`}
          aria-current={item.id === activeView || item.sub?.includes(activeView) || item.dropdown?.includes(activeView) || activeNestedChild || (item.id === 'who-we-serve' && activeView.startsWith('who-')) ? 'page' : undefined}
          aria-haspopup={hasDropdown ? 'true' : undefined}
          onClick={(event) => {
            event.preventDefault();
            go(item.id);
          }}
        >
          {t(item.label)}
          {hasDropdown && <span className="nav-chevron" aria-hidden="true">⌄</span>}
        </a>
        {hasDropdown && (
          <ul className="nav-dropdown">
            {childItems.map((id) => (
              <li className={NAV_NESTED_CHILDREN[id]?.length ? 'nav-dropdown-has-submenu' : undefined} key={id}>
                <a
                  href={`#${id}`}
                  aria-current={activeView === id || NAV_NESTED_CHILDREN[id]?.some((nestedItem) => nestedItem.id === activeView) ? 'page' : undefined}
                  aria-haspopup={NAV_NESTED_CHILDREN[id]?.length ? 'true' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    go(id);
                  }}
                >
                  {t(NAV_CHILD_LABELS[id] || id)}
                  {NAV_NESTED_CHILDREN[id]?.length > 0 && <span className="submenu-chevron" aria-hidden="true">›</span>}
                </a>
                {NAV_NESTED_CHILDREN[id]?.length > 0 && (
                  <ul className="nav-submenu">
                    {NAV_NESTED_CHILDREN[id].map((nestedItem) => (
                      <li key={nestedItem.id}>
                        <a
                          href={`#${nestedItem.id}`}
                          aria-current={activeView === nestedItem.id ? 'page' : undefined}
                          onClick={(event) => {
                            event.preventDefault();
                            go(nestedItem.id);
                          }}
                        >
                          {t(nestedItem.label)}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
      </li>
    );
  });

  const renderActions = (mobile = false) => (
    <div className={`header-actions${mobile ? ' mobile-actions' : ''}`}>
      <button className="rgbtn" type="button" onClick={() => setShowRegionDialog(true)}>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
        <span>{t(regionLabel || 'Global')}</span>
      </button>
      {currentUser ? (
        <>
          <a className="client-portal-link" href="#clientmain">{t("Client Portal")}</a>
          <span className="user-name" title={currentUser.displayName || currentUser.email}>
            {currentUser.displayName || currentUser.email}
          </span>
          <button className="logout-button" type="button" onClick={onSignOut} disabled={signingOut}>
            {signingOut ? 'Signing out…' : t('Log out')}
          </button>
        </>
      ) : (
        <>
          <a className="login-link" href="#login" onClick={(event) => { event.preventDefault(); go('login'); }}>{t("Login")}</a>
          <a className="register-link" href="#login" onClick={(event) => { event.preventDefault(); go('login'); }}>{t("Register Now")}</a>
        </>
      )}
      {authActionError && <span className="auth-action-error" role="alert">{authActionError}</span>}
    </div>
  );

  return (
    <>
      <header id="hd">
        <div className="wrap bar">
          <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); go('home'); }} aria-label="Orvantis Financial Group home">
            <svg viewBox="0 0 336 76" role="img" aria-hidden="true"><use href="#logo" /></svg>
          </a>
         
          <nav className="desktop-nav" aria-label="Main navigation">
            <ul className="nav">{renderNavItems()}</ul>
          </nav>
           <LanguagePicker />
          {renderActions()}
          {currentUser && (
            <span className="mobile-user-name" title={currentUser.displayName || currentUser.email}>
              {currentUser.displayName || currentUser.email}
            </span>
          )}
          <button
            className="burger"
            type="button"
            aria-label={showMobileMenu ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={showMobileMenu}
            aria-controls="menu"
            onClick={() => setShowMobileMenu((open) => !open)}
          >
            <i /><i />
          </button>
        </div>
      </header>

      {showMobileMenu && (
        <button
          className="menu-backdrop"
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setShowMobileMenu(false)}
        />
      )}
      <nav id="menu" aria-label="Mobile navigation" className={showMobileMenu ? 'open' : ''} inert={!showMobileMenu}>
        <ul className="nav">{renderNavItems()}</ul>
        {renderActions(true)}
      </nav>
    </>
  );
}
