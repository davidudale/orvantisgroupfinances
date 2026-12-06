export default function LandingDialogs({ profile, setProfile, showRegionDialog, setShowRegionDialog, REGIONS, setRegionLabel, cookieVisible, setCookieVisible }) {
  return (
    <>
          {profile && (
            <dialog id="pd" open aria-label="Executive profile" onClick={e => { if (e.target === e.currentTarget) setProfile(null); }}>
              <button className="x" aria-label="Close profile" onClick={() => setProfile(null)}>&times;</button>
              <div className="pf" id="pb">
                <img src={profile.img} alt={profile.name} loading="lazy" />
                <div style={{ marginTop: '1rem' }}>
                  <span className="dept">{profile.dept}</span>
                  <h3>{profile.name}</h3>
                <p style={{ fontWeight: 500 }}>{profile.role}</p>
                {profile.focus && <p style={{ color: 'var(--muted)' }}>{profile.focus}</p>}
                <h4>Biography</h4>
                  <p>{profile.bio}</p>
                {profile.responsibilities?.length > 0 && <><h4>Leadership Responsibilities</h4><ul>{profile.responsibilities.map(item => <li key={item}>{item}</li>)}</ul></>}
                {profile.tag && <p className="tag">{profile.tag}</p>}
                </div>
              </div>
            </dialog>
          )}
    
          {showRegionDialog && (
            <dialog id="rg" open aria-label="Select your region" onClick={e => { if (e.target === e.currentTarget) setShowRegionDialog(false); }}>
              <button className="x" aria-label="Close" onClick={() => setShowRegionDialog(false)}>&times;</button>
              <div className="pf">
                <span className="eyebrow">Region</span><h2>Select Your Region</h2>
                <div id="rgl">
                  {REGIONS.map(r => (
                  <button key={r.id} onClick={() => { setRegionLabel(r.title); try { localStorage.setItem('oreg', r.title); } catch { /* Keep the selected region for this session. */ } setShowRegionDialog(false); }}>
                      <b>{r.title}</b><span>{r.blurb.slice(0, 60)}…</span>
                    </button>
                  ))}
                </div>
              </div>
            </dialog>
          )}
    
          {cookieVisible && (
            <div id="ck" role="dialog" aria-label="Cookie consent">
              <span>We use essential cookies to run this site. You can accept or decline optional cookies.</span>
              <button className="btn" onClick={() => { try { localStorage.setItem('orvantis-cookie', 'accept'); } catch { /* Cookie preferences remain session-only when storage is unavailable. */ } setCookieVisible(false); }}>Accept</button>
              <button className="btn ghost" onClick={() => { try { localStorage.setItem('orvantis-cookie', 'decline'); } catch { /* Cookie preferences remain session-only when storage is unavailable. */ } setCookieVisible(false); }}>Decline</button>
            </div>
          )}
    </>
  );
}
