export default function ClientHeader({ user, signingOut = false, onSignOut }) {
  const userName = user?.displayName || user?.email || 'Client';

  return (
    <header className="client-portal-header">
      <a className="client-portal-brand" href="#home" aria-label="Orvantis Financial Group home">
        ORVANTIS <span>CLIENT PORTAL</span>
      </a>
      <div className="client-portal-account">
        <span className="client-portal-user" title={userName}>{userName}</span>
        <button className="logout-button" type="button" onClick={onSignOut} disabled={signingOut}>
          {signingOut ? 'Signing out...' : 'Log out'}
        </button>
      </div>
    </header>
  );
}
