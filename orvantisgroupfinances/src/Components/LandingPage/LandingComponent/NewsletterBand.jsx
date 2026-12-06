export default function NewsletterBand({ submitForm, formStatus }) {
  return (
          <section className="mist" id="nlband">
            <div className="wrap cols">
              <div><span className="eyebrow">Newsletter</span><h2 style={{ fontSize: 'clamp(2rem,6vw,3rem)' }}>Market Insights in Your Inbox</h2></div>
              <form className="news" id="nl" name="newsletter" method="POST" data-netlify="true" data-netlify-honeypot="bot-field" noValidate onSubmit={e => submitForm(e, 'newsletter')}>
                <input type="hidden" name="form-name" value="newsletter" />
                <input className="hp" name="bot-field" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <p style={{ margin: 0, color: '#566174' }}>Subscribe to company updates and financial publications.</p>
                <div className="f"><div className="nrow"><input id="ne" name="email" type="email" placeholder="Email address" aria-label="Email address" required /><button className="btn" type="submit">Subscribe</button></div><div className="err" /></div>
                <div className="f"><label className="chk"><input type="checkbox" name="consent" required /><span>I agree to receive email from Orvantis Financial Group and accept the Privacy Policy.</span></label><div className="err" /></div>
                <div className="ok" role="status">{formStatus.newsletter}</div>
              </form>
            </div>
          </section>
  );
}
