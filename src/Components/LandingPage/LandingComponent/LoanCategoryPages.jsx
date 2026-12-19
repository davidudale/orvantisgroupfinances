import { useTranslation } from 'react-i18next'
import Copy from '../../../i18n/Copy.jsx'
const HUMANITARIAN_FOCUS = [
  'Economic recovery',
  'Small-scale businesses and agricultural enterprises',
  'Poverty reduction',
  'Sustainable community development',
]

export default function LoanCategoryPages({ activeView, DIV, setEnquiryDepartment, go }) {
  const { t } = useTranslation()
  const loans = DIV.find((division) => division.id === 'loans')
  if (!loans || !['humanitarian-loan', 'business-loan'].includes(activeView)) return null

  const humanitarian = activeView === 'humanitarian-loan'
  const program = loans.loanPrograms.find(([id]) => id === activeView)
  const services = humanitarian ? [] : loans.services

  return (
    <div className="view loan-category-view" data-v={activeView}>
      <div className="band" style={{ backgroundImage: `linear-gradient(90deg, rgba(5, 18, 34, .84), rgba(5, 18, 34, .56)), url(${loans.img})` }}>
        <div className="wrap">
          <span className="eyebrow">{t("Loan Services")}</span>
          <h1>{humanitarian ? 'Humanitarian Aid' : 'Business Loan'}</h1>
          <p>{humanitarian
            ? 'Financing initiatives intended to support recovery, livelihoods and sustainable community development.'
            : 'Financing options for businesses, projects, entrepreneurs and personal needs.'}</p>
          <div className="btns">
            <button className="btn" type="button" onClick={() => { setEnquiryDepartment('Loan Services'); go('enquiries'); }}>
              <Copy>{"Enquire Now"}</Copy>
            </button>
            <button className="btn ghost" type="button" onClick={() => go('loans')}>
              <Copy>{"All Loan Services"}</Copy>
            </button>
          </div>
        </div>
      </div>

      {humanitarian ? (
        <>
          <section>
            <div className="wrap split loan-category-overview">
              <div>
                <span className="eyebrow"><Copy>{"Programme Overview"}</Copy></span>
                <h2>{program?.[1] || 'Humanitarian Aid'}</h2>
              </div>
              <div>
                <div className="loan-category-copy">
                  {(program?.[2] || '').split('\n\n').map((paragraph) => <p key={paragraph}><Copy>{paragraph}</Copy></p>)}
                </div>
              </div>
            </div>
          </section>
          <section className="mist">
            <div className="wrap">
              <span className="eyebrow"><Copy>{"Areas of Focus"}</Copy></span>
              <h2><Copy>{"Supporting sustainable outcomes"}</Copy></h2>
              <ul className="loan-category-focus">
                {HUMANITARIAN_FOCUS.map((item) => <li key={item}><Copy>{item}</Copy></li>)}
              </ul>
            </div>
          </section>
        </>
      ) : (
        <>
          <section>
            <div className="wrap split loan-category-overview">
              <div>
                <span className="eyebrow"><Copy>{"Business Financing"}</Copy></span>
                <h2><Copy>{"Funding shaped around your plans"}</Copy></h2>
              </div>
              <div>
                <div className="loan-category-copy">
                  {(program?.[2] || '').split('\n\n').map((paragraph) => <p key={paragraph}><Copy>{paragraph}</Copy></p>)}
                </div>
                <ul className="list">
                  {loans.focus.map((item) => <li key={item}><Copy>{item}</Copy></li>)}
                </ul>
              </div>
            </div>
          </section>
          <section className="mist">
            <div className="wrap">
              <span className="eyebrow"><Copy>{"Financing Options"}</Copy></span>
              <h2><Copy>{"Explore business and personal finance"}</Copy></h2>
              <div className="divs loan-category-services">
                {services.map(([title, description], index) => (
                  <article className="divCard" key={title}>
                    <div className="ic loan-category-service-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</div>
                    <h3><Copy>{title}</Copy></h3>
                    <p><Copy>{description}</Copy></p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      <section className="process-section">
        <div className="wrap">
          <span className="eyebrow"><Copy>{"How It Works"}</Copy></span>
          <h2><Copy>{"A simple, transparent process"}</Copy></h2>
          <div className="steps process-grid">
            {loans.steps.map(([title, description], index) => (
              <article key={title}>
                <i>{String(index + 1).padStart(2, '0')}</i>
                <h3><Copy>{title}</Copy></h3>
                <p><Copy>{description}</Copy></p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="navy">
        <div className="wrap split loan-category-cta">
          <div>
            <span className="eyebrow"><Copy>{"Talk to Our Team"}</Copy></span>
            <h2><Copy>{"Discuss your financing needs"}</Copy></h2>
          </div>
          <div>
            <p><Copy>{loans.note}</Copy></p>
            <button className="btn" type="button" onClick={() => { setEnquiryDepartment('Loan Services'); go('enquiries'); }}>
              <Copy>{"Make an Enquiry"}</Copy>
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
