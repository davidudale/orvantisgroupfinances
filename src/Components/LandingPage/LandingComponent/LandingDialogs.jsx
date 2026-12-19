import { useTranslation } from 'react-i18next'
import Copy from '../../../i18n/Copy.jsx'
export default function LandingDialogs({ profile, setProfile, showRegionDialog, setShowRegionDialog, REGIONS, setRegionLabel, cookieVisible, setCookieVisible }) {
  const { t } = useTranslation()
  return (
    <>
          {profile && (
            <dialog id="pd" ref={node => { if (node && !node.open) node.showModal(); }} onCancel={() => setProfile(null)} aria-labelledby="profile-name" onClick={e => { if (e.target === e.currentTarget) setProfile(null); }}>
              <button className="x" aria-label="Close profile" onClick={() => setProfile(null)}>&times;</button>
              <div className="pf" id="pb">
                <img src={profile.img} alt={profile.name} loading="lazy" />
                <div style={{ marginTop: '1rem' }}>
                  <span className="dept"><Copy>{profile.dept}</Copy></span>
                  <h3 id="profile-name">{profile.name}</h3>
                <p style={{ fontWeight: 500 }}><Copy>{profile.role}</Copy></p>
                {profile.focus && <p style={{ color: 'var(--muted)' }}><Copy>{profile.focus}</Copy></p>}
                <h4>{t("Biography")}</h4>
                {profile.bio.map(text => <p key={text}><Copy>{text}</Copy></p>)}
                {profile.responsibilities?.length > 0 && <><h4>{t("Leadership Responsibilities")}</h4><ul>{profile.responsibilities.map(item => <li key={item}><Copy>{item}</Copy></li>)}</ul></>}
                {profile.philosophy && <><h4><Copy>{"Leadership Philosophy"}</Copy></h4>{profile.philosophy.map(text => <p key={text}><Copy>{text}</Copy></p>)}</>}
                {profile.vision && <><h4>{t("Vision & Mission")}</h4>{profile.vision.map(text => <p key={text}><Copy>{text}</Copy></p>)}</>}
                <h4>{t("Professional Details")}</h4>
                <dl>
                  {Object.entries(profile.details).map(([label, value]) => (
                    <div key={label}><dt><Copy>{label}</Copy></dt><dd><Copy>{value}</Copy></dd></div>
                  ))}
                </dl>
                {profile.tag && <p className="tag"><Copy>{profile.tag}</Copy></p>}
                </div>
              </div>
            </dialog>
          )}
    
          {showRegionDialog && (
            <dialog id="rg" open aria-label="Select your region" onClick={e => { if (e.target === e.currentTarget) setShowRegionDialog(false); }}>
              <button className="x" aria-label="Close" onClick={() => setShowRegionDialog(false)}>&times;</button>
              <div className="pf">
                <span className="eyebrow">{t("Region")}</span><h2><Copy>{"Select a region"}</Copy></h2>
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
              <span>{t("We use essential cookies to run this site. You can accept or decline optional cookies.")}</span>
              <button className="btn" onClick={() => { try { localStorage.setItem('orvantis-cookie', 'accept'); } catch { /* Cookie preferences remain session-only when storage is unavailable. */ } setCookieVisible(false); }}>{t("Accept")}</button>
              <button className="btn ghost" onClick={() => { try { localStorage.setItem('orvantis-cookie', 'decline'); } catch { /* Cookie preferences remain session-only when storage is unavailable. */ } setCookieVisible(false); }}>{t("Decline")}</button>
            </div>
          )}
    </>
  );
}
