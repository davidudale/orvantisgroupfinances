import { useTranslation } from 'react-i18next'
import Copy from '../../../i18n/Copy.jsx'
export default function SiteFooter({ go, DIV, setCookieVisible }) {
  const { t } = useTranslation()
  return (
          <footer>
            <div className="wrap">
              <div className="fg" id="fg">
                <div className="col">
                  <svg viewBox="0 0 336 76"><use href="#logo" /></svg>
                  <p style={{ color: '#a3b6d0', marginBottom: '1rem', maxWidth: '30ch' }}><Copy>{"Capital. Strategy. Opportunity. A diversified financial holding company."}</Copy></p>
                  <div className="social" />
                </div>
                {[
            { title: 'Company', links: [['About Us', 'about'], ['Leadership', 'leadership'], ['Our History', 'history'], ['Careers', 'careers']] },
            { title: 'What We Do', links: DIV.map(division => [division.title, division.id]) },
            { title: 'Resources', links: [['Who We Serve', 'who-we-serve'], ['Insights', 'insights'], ['FAQ', 'faq'], ['Enquiries', 'enquiries'], ['Register', 'register'], ['Login', 'login']] },
            { title: 'Legal', links: [['Privacy Policy', 'legal'], ['Terms of Use', 'legal'], ['Cookie Policy', 'legal'], ['Regulatory Disclosures', 'legal']] }
                ].map(c => (
                  <div key={c.title} className="col">
                    <h4>{t(c.title)}</h4>
                <ul>{c.links.map(([label, id]) => <li key={label}><a href={`#${id}`} onClick={e => { e.preventDefault(); go(id); }}>{t(label)}</a></li>)}{c.title === 'Resources' && <li><a href="#admin-login">{t("Admin Portal")}</a></li>}{c.title === 'Legal' && <li><button className="footer-link" type="button" onClick={() => setCookieVisible(true)}>{t("Manage Cookies")}</button></li>}</ul>
                  </div>
                ))}
                <div className="copy">
                  <span>© {new Date().getFullYear()} <Copy>{"Orvantis Financial Group. All rights reserved."}</Copy></span>
                  <span><a href="#legal" onClick={e => { e.preventDefault(); go('legal'); }}>{t("Privacy Policy")}</a> · <a href="#legal" onClick={e => { e.preventDefault(); go('legal'); }}>{t("Terms of Use")}</a> · <a href="#legal" onClick={e => { e.preventDefault(); go('legal'); }}>{t("Cookie Policy")}</a></span>
                </div>
              </div>
            </div>
          </footer>
  );
}
