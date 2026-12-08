const HUMANITARIAN_FOCUS = [
  'Economic recovery',
  'Small-scale businesses and agricultural enterprises',
  'Poverty reduction',
  'Sustainable community development',
]

export default function LoanCategoryPages({ activeView, DIV, setEnquiryDepartment, go }) {
  const loans = DIV.find((division) => division.id === 'loans')
  if (!loans || !['humanitarian-loan', 'business-loan'].includes(activeView)) return null

  const humanitarian = activeView === 'humanitarian-loan'
  const program = loans.loanPrograms.find(([id]) => id === activeView)
  const services = humanitarian ? [] : loans.services

  return (
    <div className="view loan-category-view" data-v={activeView}>
      <div className="band" style={{ backgroundImage: `linear-gradient(90deg, rgba(5, 18, 34, .84), rgba(5, 18, 34, .56)), url(${loans.img})` }}>
        <div className="wrap">
          <span className="eyebrow">Loan Services</span>
          <h1>{humanitarian ? 'Humanitarian Loan' : 'Business Loan'}</h1>
          <p>{humanitarian
            ? 'Financing initiatives intended to support recovery, livelihoods and sustainable community development.'
            : 'Financing options for businesses, projects, entrepreneurs and personal needs.'}</p>
          <div className="btns">
            <button className="btn" type="button" onClick={() => { setEnquiryDepartment('Loan Services'); go('enquiries'); }}>
              Enquire Now
            </button>
            <button className="btn ghost" type="button" onClick={() => go('loans')}>
              All Loan Services
            </button>
          </div>
        </div>
      </div>

      {humanitarian ? (
        <>
          <section>
            <div className="wrap split loan-category-overview">
              <div>
                <span className="eyebrow">Programme Overview</span>
                <h2>{program?.[1] || 'Humanitarian Aid'}</h2>
              </div>
              <div>
                <div className="loan-category-copy">
                  {(program?.[2] || '').split('\n\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </div>
            </div>
          </section>
          <section className="mist">
            <div className="wrap">
              <span className="eyebrow">Areas of Focus</span>
              <h2>Supporting sustainable outcomes</h2>
              <ul className="loan-category-focus">
                {HUMANITARIAN_FOCUS.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </section>
        </>
      ) : (
        <>
          <section>
            <div className="wrap split loan-category-overview">
              <div>
                <span className="eyebrow">Business Financing</span>
                <h2>Funding shaped around your plans</h2>
              </div>
              <div>
                <div className="loan-category-copy">
                  {(program?.[2] || '').split('\n\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
                <ul className="list">
                  {loans.focus.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            </div>
          </section>
          <section className="mist">
            <div className="wrap">
              <span className="eyebrow">Financing Options</span>
              <h2>Explore business and personal finance</h2>
              <div className="divs loan-category-services">
                {services.map(([title, description], index) => (
                  <article className="divCard" key={title}>
                    <div className="ic loan-category-service-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      <section className="process-section">
        <div className="wrap">
          <span className="eyebrow">How It Works</span>
          <h2>A simple, transparent process</h2>
          <div className="steps process-grid">
            {loans.steps.map(([title, description], index) => (
              <article key={title}>
                <i>{String(index + 1).padStart(2, '0')}</i>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="navy">
        <div className="wrap split loan-category-cta">
          <div>
            <span className="eyebrow">Talk to Our Team</span>
            <h2>Discuss your financing needs</h2>
          </div>
          <div>
            <p>{loans.note}</p>
            <button className="btn" type="button" onClick={() => { setEnquiryDepartment('Loan Services'); go('enquiries'); }}>
              Make an Enquiry
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
