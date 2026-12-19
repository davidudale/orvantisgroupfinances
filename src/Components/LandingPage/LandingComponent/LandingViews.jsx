import { useRef } from "react";
import descriptions from "../jobDescriptions.json";
import ClientLogin from "./ClientLogin.jsx";
import AccountRequestForm from "./AccountRequestForm.jsx";
import LoanCategoryPages from "./LoanCategoryPages.jsx";
import humanitarianImageOne from "../../../assets/4.jpeg";
import humanitarianImageTwo from "../../../assets/5.jpeg";

function JobDescription({ role, email }) {
  const dialog = useRef(null);
  const job = descriptions[role];
  if (!job) return null;

  return (
    <>
      <button
        className="job-link"
        aria-label={`View job description for ${role}`}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current.showModal();
          dialog.current.scrollTop = 0;
        }}
      >
        View job description
      </button>
      <dialog ref={dialog} className="job-description" aria-label={role}>
        <header>
          <h2>{role}</h2>
          <button aria-label="Close job description" onClick={() => dialog.current.close()}>&times;</button>
        </header>
        <dl>
          {Object.entries(job.details).map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        {job.sections.map(({ title, blocks }) => (
          <div key={title}>
            {title === "Essential Requirements" || title === "Desirable Requirements"
              ? <h4>{title}</h4> : <h3>{title}</h3>}
            {blocks.map((block, index) => Array.isArray(block)
              ? <ul key={index}>{block.map(item => <li key={item}>{item}</li>)}</ul>
              : <p key={index}>{block}</p>)}
          </div>
        ))}
        <a className="btn primary" href={`mailto:${email}?subject=${encodeURIComponent(`Application: ${role}`)}`}>
          Apply for {role}
        </a>
      </dialog>
    </>
  );
}

export default function LandingViews({
  activeView,
  C,
  heroImage,
  siteImages,
  DIV,
  WHO,
  ART,
  FAQ,
  CLIENTS,
  REGIONS,
  COUNTRIES_BY_REGION,
  LEADERS,
  ICONS,
  ICON_ORDER,
  filteredLeaders,
  deptFilter,
  setDeptFilter,
  search,
  setSearch,
  setProfile,
  enquiryDepartment,
  setEnquiryDepartment,
  investorType,
  setInvestorType,
  registrationRegion,
  setRegistrationRegion,
  registrationCountry,
  setRegistrationCountry,
  formStatus,
  submitForm,
  poster,
  divCard,
  artCard,
  go,
  onAccountCreated,
}) {
  const loanDivision = DIV.find((division) => division.id === 'loans');

  return (
    <main id="main">
      {/* HOME */}
      <div className="view" data-v="home" hidden={activeView !== "home"}>
        <div
          className="hero"
          id="heroBg"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(5, 18, 34, .65), rgba(5, 18, 34, .9)), url(${heroImage})`,
          }}
        >
          <div className="wrap">
            <svg
              className="logo in"
              viewBox="0 0 336 76"
              role="img"
              aria-label="Orvantis Financial Group"
            >
              <use href="#logo" />
            </svg>
            <h1 className="in">CAPITAL. STRATEGY. OPPORTUNITY.</h1>
            <p className="in" id="heroP">
              {C.heroP}
            </p>
            <div className="btns in">
              <a
                className="btn"
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  go("about");
                }}
              >
                Discover Orvantis
              </a>
              <a
                className="btn ghost"
                href="#what-we-do"
                onClick={(e) => {
                  e.preventDefault();
                  go("what-we-do");
                }}
              >
                Explore What We Do
              </a>
            </div>
          </div>
        </div>
        <section className="mist home-services">
          <div className="wrap">
            <span className="eyebrow">What We Do</span>
            <h2>A Different Perspective on Financial Growth.</h2>
            <p className="landing-intro-copy" id="introP">
              {C.introP}
            </p>
            <div className="posters" id="posters">
              {DIV.slice(0, 3).map(poster)}
            </div>
            <div className="divs" id="homeDivs" style={{ marginTop: "1.2rem" }}>
              {DIV.map(divCard)}
            </div>
          </div>
        </section>
        <section className="dark">
          <div className="wrap split reveal">
            <div>
              <span className="eyebrow">Our Approach</span>
              <h2>Creating Value Beyond Capital.</h2>
            </div>
            <div>
              <p className="landing-feature-copy" id="philP">
                {C.philP}
              </p>
              <a
                className="btn ghost"
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  go("about");
                }}
              >
                Who We Are
              </a>
            </div>
          </div>
        </section>
        <section className="mist">
          <div className="wrap">
            <span className="eyebrow">Who We Serve</span>
            <h2>Built Around the People We Serve</h2>
            <div className="home-client-grid" id="homeWho">
              {CLIENTS.map((client) => (
                <article className="home-client-card" key={client.title}>
                  <img src={client.image} alt={client.imageAlt} loading="lazy" />
                  <div className="home-client-card-copy">
                    <h3>{client.title}</h3>
                    <p>{client.blurb}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="home-loan-section">
          <div className="wrap">
            <span className="eyebrow">Loan Services</span>
            <h2>Explore our loan categories</h2>
            <p className="home-loan-intro">Learn about humanitarian support and business financing, including the areas each category is intended to serve.</p>
            <div className="home-loan-grid">
              {(loanDivision?.loanPrograms || []).map(([id, title, description]) => (
                <article className="home-loan-card" key={id}>
                  <span className="home-loan-card-label">{id === 'humanitarian-loan' ? 'Humanitarian Loan' : 'Business Loan'}</span>
                  <h3>{title}</h3>
                  <div className="home-loan-card-copy">
                    {description.split('\n\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                  <a href={`#${id}`} onClick={(event) => { event.preventDefault(); go(id); }}>
                    Learn more <span aria-hidden="true">→</span>
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="home-company-section">
          <div className="wrap split home-company-layout">
            <div>
              <span className="eyebrow">About the Company</span>
              <h2>Driven by integrity. Built for the long term.</h2>
              <a className="btn" href="#about" onClick={(event) => { event.preventDefault(); go('about'); }}>
                About Orvantis
              </a>
            </div>
            <div className="home-company-copy">
              {C.aboutP.split('\n\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </div>
        </section>
        <section className="home-engagement-section">
          <div className="wrap">
            <div className="home-engagement-heading">
              <div>
                <span className="eyebrow">How We Engage</span>
                <h2>Thoughtful work. Lasting partnerships.</h2>
              </div>
              <p>We bring together careful analysis, practical advice and responsive service to help clients and partners move forward with clarity.</p>
            </div>
            <div className="home-engagement-grid">
              {[
                { title: 'Strategy & planning', description: 'We work with clients to understand their objectives and shape a considered path forward.', image: siteImages.projects[0] },
                { title: 'Investment collaboration', description: 'We assess opportunities with disciplined research, risk awareness and a long-term view.', image: siteImages.about[1] },
                { title: 'Responsive client support', description: 'We aim to make complex financial discussions clearer through direct communication and ongoing support.', image: siteImages.about[2] },
              ].map((engagement) => (
                <article className="home-engagement-card" key={engagement.title}>
                  <img src={engagement.image.src} alt={engagement.image.alt} loading="lazy" />
                  <div>
                    <h3>{engagement.title}</h3>
                    <p>{engagement.description}</p>
                  </div>
                </article>
              ))}
            </div>
            <a className="home-engagement-link" href="#clients" onClick={(event) => { event.preventDefault(); go('clients'); }}>Clients &amp; engagements <span aria-hidden="true">→</span></a>
          </div>
        </section>
        <section className="stats-section" aria-label="Orvantis at a glance">
          <div className="wrap stats-grid">
            <article className="stat-item">
              <svg
                viewBox="0 0 120 120"
                role="img"
                aria-label="Professional consultants"
              >
                <g
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="60" cy="25" r="12" />
                  <path d="M41 67V57c0-12 8-20 19-20s19 8 19 20v10M22 37a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm76 0a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM7 65V52c0-9 6-15 15-15s15 6 15 15v13m61 0V52c0-9 6-15 15-15s15 6 15 15v13M7 65h106" />
                  <circle cx="60" cy="83" r="18" fill="#203f8c" />
                  <path d="m51 83 6 6 12-13" />
                </g>
              </svg>
              <p className="stat-number">10+</p>
              <h3>Professional Consultants</h3>
            </article>
            <article className="stat-item">
              <svg viewBox="0 0 120 120" role="img" aria-label="Awards">
                <g
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M60 12 70 18l12 1 6 10 10 7-1 12 5 12-7 10-3 12-12 4-9 9-11-4-12 4-8-9-12-4-3-12-8-10 5-12-1-12 10-7 6-10 12-1Z" />
                  <circle cx="60" cy="54" r="24" />
                  <path d="m60 39 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z M41 78l-9 30 14-8 8 14 7-23m18-13 9 30-14-8-8 14-7-23" />
                </g>
              </svg>
              <p className="stat-number">7+</p>
              <h3>Awards</h3>
            </article>
            <article className="stat-item">
              <svg viewBox="0 0 120 120" role="img" aria-label="Happy clients">
                <g
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="54" cy="63" r="39" />
                  <path d="m38 55 5 2m22-2 5-2M39 74c5 8 13 12 22 12s17-4 22-12H39Z M80 20c-8-9-22 2-17 11l17 17 17-17c5-9-9-20-17-11Z" />
                </g>
              </svg>
              <p className="stat-number">2,000+</p>
              <h3>Happy Clients</h3>
            </article>
          </div>
        </section>
        <section className="navy">
          <div className="wrap" style={{ textAlign: "center" }}>
            <h2>Let’s Build What Comes Next.</h2>
            <p className="landing-cta-copy">
              Contact Orvantis Financial Group for a detailed discussion of your
              needs, strategic partnerships, and business opportunities.
            </p>
            <div className="btns" style={{ justifyContent: "center" }}>
              <a
                className="btn"
                href="#enquiries"
                onClick={(e) => {
                  e.preventDefault();
                  go("enquiries");
                }}
              >
                Make an Enquiry
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* WHAT WE DO */}
      <div
        className="view"
        data-v="what-we-do"
        hidden={activeView !== "what-we-do"}
      >
        <div className="band">
          <div className="wrap">
            <span className="eyebrow">What We Do</span>
            <h1>What We Do</h1>
            <p>
              Six businesses, one disciplined approach to capital, strategy and
              opportunity.
            </p>
          </div>
        </div>
        <section>
          <div className="wrap">
            <div className="divs" id="wwd">
              {DIV.map(divCard)}
            </div>
          </div>
        </section>
      </div>

      {/* WHO WE SERVE */}
      <div
        className="view"
        data-v="who-we-serve"
        hidden={activeView !== "who-we-serve"}
      >
        <div className="band">
          <div className="wrap">
            <span className="eyebrow">Who We Serve</span>
            <h1>Select Your Investor Type</h1>
            <p>
              Tell us who you are and we will point you to the right team and
              solutions.
            </p>
          </div>
        </div>
        <section>
          <div className="wrap">
            <div className="divs" id="who">
              {WHO.map(divCard)}
            </div>
          </div>
        </section>
      </div>

      {/* INSIGHTS */}
      <div
        className="view"
        data-v="insights"
        hidden={activeView !== "insights"}
      >
        <div className="band">
          <div className="wrap">
            <span className="eyebrow">Insights</span>
            <h1>Perspectives That Shape Tomorrow.</h1>
            <p>
              Financial insights, investment perspectives, corporate
              announcements and research.
            </p>
          </div>
        </div>
        <section>
          <div className="wrap">
            <div className="arts" id="arts" style={{ marginTop: 0 }}>
              {ART.map(artCard)}
            </div>
            <article className="insight-development-feature">
              <div>
                <span className="eyebrow">Development Perspective</span>
                <h2>From construction to completion</h2>
                <p>A before-and-after visualization of a commercial building development.</p>
              </div>
              <figure className="engagement-gallery-item">
                <img src={siteImages.development.src} alt={siteImages.development.alt} loading="lazy" />
                <figcaption>{siteImages.development.caption}</figcaption>
              </figure>
            </article>
          </div>
        </section>
      </div>

      {/* ABOUT US */}
      <div className="view" data-v="about" hidden={activeView !== "about"}>
        <div className="band">
          <div className="wrap">
            <span className="eyebrow">About Us</span>
            <h1>About Us</h1>
            <p>
              Orvantis Financial Group is a diversified financial holding company,
              with branches and partners across Europe, Asia, the Middle East,
              Canada and the United States.
            </p>
          </div>
        </div>
        <div className="wrap" data-tabs>
          <div className="tabs">
            {[
              ["about", "About Us"],
              ["leadership", "Leadership"],
              ["history", "Our History"],
              ["clients", "Clients"],
              ["locations", "Locations"],
            ].map(([id, label]) => (
              <button key={id} onClick={() => go(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <section>
          <div className="wrap split about-intro-grid">
            <div className="about-intro-heading">
              <span className="eyebrow">Who We Are</span>
              <h2>Driven by Integrity. Built for the Long Term.</h2>
              <div className="about-intro-images">
                <img
                  src={humanitarianImageOne}
                  alt="Humanitarian relief volunteers supporting a local community"
                  loading="lazy"
                />
                <img
                  src={humanitarianImageTwo}
                  alt="Relief workers delivering humanitarian aid to families"
                  loading="lazy"
                />
              </div>
            </div>
            <div className="about-intro-copy">
              {C.aboutP.split('\n\n').map((paragraph, index) => (
                <p id={index === 0 ? 'aboutP' : undefined} key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>
        <section className="navy">
          <div className="wrap">
            <span className="eyebrow">Vision &amp; Mission</span>
            <h2>Where We Are Heading</h2>
            <div className="vm">
              <div>
                <h3>Our Vision</h3>
                <p id="vis">{C.vis}</p>
              </div>
              <div>
                <h3>Our Mission</h3>
                <p id="mis">{C.mis}</p>
              </div>
            </div>
          </div>
        </section>
        <section className="dark">
          <div className="wrap">
            <span className="eyebrow">Corporate Values</span>
            <h2>What We Stand For</h2>
            <div className="vals" id="vals">
              {C.values.map((title, i) => (
                <div key={title} className="val">
                  <div className="ic">{ICONS[ICON_ORDER[i % 6]]}</div>
                  <h3>{title}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section>
          <div className="wrap">
            <span className="eyebrow">Our Teams</span>
            <h2>People at Work</h2>
          </div>
        </section>
        <div className="gal" id="gal1">
          {siteImages.about.map((image) => (
            <img
              key={image.src}
              src={image.src}
              alt={image.alt}
              loading="lazy"
            />
          ))}
        </div>
      </div>

      {/* LEADERSHIP */}
      <div
        className="view"
        data-v="leadership"
        hidden={activeView !== "leadership"}
      >
        <div className="band">
          <div className="wrap">
            <span className="eyebrow">About Us</span>
            <h1>Leadership</h1>
            <p>
              Driven by people. Defined by excellence. Meet the leaders guiding
              Orvantis Financial Group.
            </p>
          </div>
        </div>
        <div className="wrap" data-tabs>
          <div className="tabs">
            {[
              ["about", "About Us"],
              ["leadership", "Leadership"],
              ["history", "Our History"],
              ["clients", "Clients"],
              ["locations", "Locations"],
            ].map(([id, label]) => (
              <button key={id} onClick={() => go(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <section>
          <div className="wrap">
            <div
              className="tools"
              id="tools"
              role="group"
              aria-label="Filter by department"
            >
              {["All", ...new Set(LEADERS.map((l) => l.dept))].map((d) => (
                <button
                  key={d}
                  aria-pressed={deptFilter === d}
                  onClick={() => setDeptFilter(d)}
                >
                  {d}
                </button>
              ))}
              <input
                type="search"
                placeholder="Search profiles…"
                style={{
                  padding: ".6rem 1rem",
                  font: "inherit",
                  border: "1px solid var(--line)",
                  borderRadius: "999px",
                  background: "var(--paper-2)",
                  color: "var(--ink)",
                  maxWidth: 260,
                  marginLeft: "auto",
                }}
                value={search}
                onChange={(e) => setSearch(e.target.value.toLowerCase())}
              />
            </div>
            <div className="people" id="ppl">
              {filteredLeaders.map((l) => (
                <article
                  key={l.id}
                  className="person"
                  tabIndex={0}
                  onClick={() => setProfile(l)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setProfile(l);
                  }}
                >
                  <img src={l.img} alt={l.name} loading="lazy" />
                  <div className="c">
                    <span className="dept">{l.dept}</span>
                    <h3>{l.name}</h3>
                    <p>{l.role}</p>
                  </div>
                </article>
              ))}
            </div>
            <p id="none" className={filteredLeaders.length === 0 ? "show" : ""}>
              No profiles match your search.
            </p>
          </div>
        </section>
      </div>

      {/* HISTORY */}
      <div className="view" data-v="history" hidden={activeView !== "history"}>
        <div className="band">
          <div className="wrap">
            <span className="eyebrow">About Us</span>
            <h1>Our History</h1>
            <p>The story of how Orvantis Financial Group is being built.</p>
          </div>
        </div>
        <div className="wrap" data-tabs>
          <div className="tabs">
            {[
              ["about", "About Us"],
              ["leadership", "Leadership"],
              ["history", "Our History"],
              ["clients", "Clients"],
              ["locations", "Locations"],
            ].map(([id, label]) => (
              <button key={id} onClick={() => go(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <section>
          <div className="wrap" style={{ maxWidth: 820 }}>
            <span className="badge">Draft: milestones to be supplied</span>
            <div className="tl" id="tl">
              {C.history.map(([date, title, description]) => (
                <article className="tl-item" key={title}>
                  <b>{date}</b>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* CLIENTS */}
      <div className="view" data-v="clients" hidden={activeView !== "clients"}>
        <div className="band">
          <div className="wrap">
            <span className="eyebrow">About Us</span>
            <h1>Clients &amp; Past Engagements</h1>
            <p>The clients we serve and the work we have delivered.</p>
          </div>
        </div>
        <div className="wrap" data-tabs>
          <div className="tabs">
            {[
              ["about", "About Us"],
              ["leadership", "Leadership"],
              ["history", "Our History"],
              ["clients", "Clients"],
              ["locations", "Locations"],
            ].map(([id, label]) => (
              <button key={id} onClick={() => go(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <section>
          <div className="wrap">
            <span className="eyebrow">Clients We Serve</span>
            <h2>Who We Work With</h2>
            <div className="divs" id="cl">
              {CLIENTS.map((x, i) => (
                <div key={x.title} className="divCard">
                  <div className="ic">{ICONS[ICON_ORDER[i % 6]]}</div>
                  <h3>{x.title}</h3>
                  <p>{x.blurb}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="mist">
          <div className="wrap">
            <span className="eyebrow" style={{ display: "block" }}>
              Past Engagements
            </span>
            <h2>Selected Projects</h2>
            <div className="divs" id="eng">
              {C.engagements.map(([title, sector, description], index) => (
                <article className="divCard" key={`${title}-${index}`}>
                  <div className="ic">
                    {ICONS[ICON_ORDER[index % ICON_ORDER.length]]}
                  </div>
                  <span className="badge">{sector}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
            <div className="gal" id="gal2">
              {siteImages.projects.map((image) => (
                <figure className={`engagement-gallery-item${image.fit === 'contain' ? ' contain-image' : ''}`} key={image.src}>
                  <img src={image.src} alt={image.alt} loading="lazy" style={{ objectPosition: image.objectPosition || 'center' }} />
                  {image.caption && <figcaption>{image.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* LOCATIONS */}
      <div
        className="view"
        data-v="locations"
        hidden={activeView !== "locations"}
      >
        <div className="band">
          <div className="wrap">
            <span className="eyebrow">About Us</span>
            <h1>Global Locations</h1>
            <p>
              Orvantis Financial Group is a diversified financial holding company, with branches and partners across five
              regions.
            </p>
          </div>
        </div>
        <div className="wrap" data-tabs>
          <div className="tabs">
            {[
              ["about", "About Us"],
              ["leadership", "Leadership"],
              ["history", "Our History"],
              ["clients", "Clients"],
              ["locations", "Locations"],
            ].map(([id, label]) => (
              <button key={id} onClick={() => go(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <section>
          <div className="wrap">
            <div className="divs" id="regs" style={{ marginTop: "" }}>
              {REGIONS.map((x, i) => (
                <div key={x.id} className="divCard">
                  <div className="ic">{ICONS[ICON_ORDER[i % 6]]}</div>
                  <h3>{x.title}</h3>
                  <p>{x.blurb}</p>
                </div>
              ))}
            </div>
            <div className="office-directory">
              <h2>Our Offices</h2>
              <div className="office-grid">
                {C.offices.map((office) => (
                  <article className="office-card" key={office.city}>
                    <h3>{office.city}</h3>
                    <p className="office-country">{office.country}</p>
                    <address>{office.address}</address>
                    <a href={`tel:${office.phone.replace(/[^+\d]/g, "")}`}>
                      {office.phone}
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* CAREERS */}
      <div className="view" data-v="careers" hidden={activeView !== "careers"}>
        <div className="band">
          <div className="wrap">
            <span className="eyebrow">Careers</span>
            <h1>Working at Orvantis</h1>
            <p>
              Rigorous thinking, integrity and professional growth go together
              here.
            </p>
          </div>
        </div>
        <section>
          <div className="wrap">
            <div className="split careers-intro">
              <div>
                <h2>Build a Career with Orvantis</h2>
              </div>
              <div>
                <p>
                  Our workplace philosophy centers on responsibility,
                  collaboration and long-term development, with room to grow
                  professionally alongside the group.
                </p>
                <p>
                  Explore the current opportunities below. Select a role to
                  contact our team about applying.
                </p>
              </div>
            </div>
            <div className="careers-vacancies">
              <div className="careers-vacancies-heading">
                <div>
                  <span className="eyebrow">Opportunities</span>
                  <h2>Current Vacancies</h2>
                </div>
                <a
                  className="btn line"
                  id="cvLink"
                  href={`mailto:${C.email}?subject=${encodeURIComponent("CV Submission")}`}
                >
                  Send Your CV
                </a>
              </div>
              <div className="careers-vacancy-grid">
                {[
                  "Security Officer",
                  "Office Manager",
                  "Human Resources Officer",
                  "Recruitment Officer",
                  "Administrative Assistant",
                  "Administrative Officer",
                  "Humanitarian Aid Coordinator",
                  "Field Operations Officer",
                  "Relief Distribution Officer",
                  "Food Security Officer",
                  "Logistics Coordinator",
                  "Refugee Support Officer",
                ].map((role) => (
                  <article className="careers-vacancy" key={role}>
                    <div>
                      <h3>{role}</h3>
                      <JobDescription role={role} email={C.email} />
                    </div>
                    <a
                      href={`mailto:${C.email}?subject=${encodeURIComponent(`Application: ${role}`)}`}
                      aria-label={`Apply for ${role}`}
                    >
                      Apply <span aria-hidden="true">→</span>
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ENQUIRIES */}
      <div
        className="view"
        data-v="enquiries"
        hidden={activeView !== "enquiries"}
      >
        <div className="band">
          <div className="wrap">
            <span className="eyebrow">Enquiries</span>
            <h1>Connect With ORVANTIS.</h1>
            <p>
              We welcome enquiries from businesses, institutions, prospective
              partners, professionals, and other interested parties.
            </p>
          </div>
        </div>
        <section className="dark">
          <div className="wrap cols">
            <div>
              <div className="detail" style={{ marginTop: 0 }}>
                <div>
                  <b>Email</b>
                  <a id="mail" href={`mailto:${C.email}`}>
                    {C.email}
                  </a>
                </div>
              </div>
              <div className="office-directory office-directory--contact">
                <h2>Our Offices</h2>
                <div className="office-grid office-grid--dark">
                  {C.offices.map((office) => (
                    <article className="office-card" key={office.city}>
                      <h3>{office.city}</h3>
                      <p className="office-country">{office.country}</p>
                      <address>{office.address}</address>
                      <a href={`tel:${office.phone.replace(/[^+\d]/g, "")}`}>
                        {office.phone}
                      </a>
                    </article>
                  ))}
                </div>
              </div>
              <p style={{ marginTop: "2rem" }}>
                <a
                  href="#faq"
                  style={{ color: "#5db3ff" }}
                  onClick={(e) => {
                    e.preventDefault();
                    go("faq");
                  }}
                >
                  Read our FAQ
                </a>
              </p>
            </div>
            <form
              id="enq"
              name="enquiry"
              method="POST"
              data-netlify="true"
              data-netlify-honeypot="bot-field"
              noValidate
              onSubmit={(e) => submitForm(e, "enquiry")}
            >
              <input type="hidden" name="form-name" value="enquiry" />
              <input
                className="hp"
                name="bot-field"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
              <div className="two">
                <div className="f">
                  <label htmlFor="q1">Full Name</label>
                  <input
                    id="q1"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                  />
                  <div className="err" />
                </div>
                <div className="f">
                  <label htmlFor="q2">Company or Organization</label>
                  <input
                    id="q2"
                    name="company"
                    type="text"
                    autoComplete="organization"
                  />
                  <div className="err" />
                </div>
              </div>
              <div className="two">
                <div className="f">
                  <label htmlFor="q3">Business Email</label>
                  <input
                    id="q3"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                  />
                  <div className="err" />
                </div>
                <div className="f">
                  <label htmlFor="q4">Phone Number</label>
                  <input id="q4" name="phone" type="tel" autoComplete="tel" />
                  <div className="err" />
                </div>
              </div>
              <div className="two">
                <div className="f">
                  <label htmlFor="q5">Country</label>
                  <input
                    id="q5"
                    name="country"
                    type="text"
                    autoComplete="country-name"
                  />
                  <div className="err" />
                </div>
                <div className="f">
                  <label htmlFor="dp">Department of Interest</label>
                  <select
                    id="dp"
                    name="department"
                    value={enquiryDepartment}
                    onChange={(event) =>
                      setEnquiryDepartment(event.target.value)
                    }
                  >
                    <option value="">Select a department</option>
                    {C.departments.map((department) => (
                      <option key={department} value={department}>
                        {department}
                      </option>
                    ))}
                  </select>
                  <div className="err" />
                </div>
              </div>
              {enquiryDepartment === "Loan Services" && (
                <div className="f">
                  <label htmlFor="loan-category">Loan category</label>
                  <select id="loan-category" name="loan_category" required>
                    <option value="">Select a loan category</option>
                    <option value="Humanitarian Loan">Humanitarian Aid</option>
                    <option value="Business Loan">Business Loan</option>
                  </select>
                  <div className="err" />
                </div>
              )}
              <div className="f">
                <label htmlFor="q6">Subject of Enquiry</label>
                <input id="q6" name="subject" type="text" required />
                <div className="err" />
              </div>
              <div className="f">
                <label htmlFor="q7">Message</label>
                <textarea id="q7" name="message" required />
                <div className="err" />
              </div>
              <div className="f">
                <label className="chk">
                  <input type="checkbox" name="consent" required />
                  <span>
                    I consent to Orvantis Financial Group using my details to
                    respond to this request, in line with the Privacy Policy.
                  </span>
                </label>
                <div className="err" />
              </div>
              <div>
                <button className="btn" type="submit">
                  Send Enquiry
                </button>
              </div>
              <div className="ok" role="status">
                {formStatus.enquiry}
              </div>
            </form>
          </div>
        </section>
      </div>

      {/* FAQ */}
      <div className="view" data-v="faq" hidden={activeView !== "faq"}>
        <div className="band">
          <div className="wrap">
            <span className="eyebrow">FAQ</span>
            <h1>Frequently Asked Questions</h1>
          </div>
        </div>
        <section>
          <div className="wrap" style={{ maxWidth: 860 }}>
            <div id="faqs">
              {FAQ.map((group) => (
                <section className="faq-group" key={group.category}>
                  <h2>{group.category}</h2>
                  {group.items.map((item) => (
                    <details key={item.q} className="faq-item">
                      <summary>{item.q}</summary>
                      <p>{item.a}</p>
                    </details>
                  ))}
                </section>
              ))}
            </div>
            <p style={{ marginTop: "2.5rem" }}>
              Didn’t find the answer you were looking for?{" "}
              <a
                href="#enquiries"
                style={{ color: "var(--blue)" }}
                onClick={(e) => {
                  e.preventDefault();
                  go("enquiries");
                }}
              >
                Contact our team.
              </a>
            </p>
          </div>
        </section>
      </div>

      {/* REGISTER */}
      <div
        className="view"
        data-v="register"
        hidden={activeView !== "register"}
      >
        <div className="band">
          <div className="wrap">
            <span className="eyebrow">Register</span>
            <h1>Register Your Interest</h1>
            <p>
              Tell us about yourself and the team will be in touch about the
              solutions that fit you.
            </p>
          </div>
        </div>
        <section>
          <div className="wrap" style={{ maxWidth: 760 }}>
            <form
              id="reg"
              name="registration"
              method="POST"
              data-netlify="true"
              data-netlify-honeypot="bot-field"
              noValidate
              onSubmit={(e) => submitForm(e, "registration")}
            >
              <input type="hidden" name="form-name" value="registration" />
              <input
                className="hp"
                name="bot-field"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
              <div className="two">
                <div className="f">
                  <label htmlFor="r1">Full Name</label>
                  <input
                    id="r1"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                  />
                  <div className="err" />
                </div>
                <div className="f">
                  <label htmlFor="r2">Email</label>
                  <input
                    id="r2"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                  />
                  <div className="err" />
                </div>
              </div>
              <div className="two">
                <div className="f">
                  <label htmlFor="r3">Organization</label>
                  <input
                    id="r3"
                    name="organization"
                    type="text"
                    autoComplete="organization"
                  />
                  <div className="err" />
                </div>
                <div className="f">
                  <label htmlFor="rt">Investor Type</label>
                  <select
                    id="rt"
                    name="investor_type"
                    value={investorType}
                    onChange={(event) => setInvestorType(event.target.value)}
                  >
                    <option value="">Select an investor type</option>
                    {WHO.map((d) => (
                      <option key={d.id} value={d.investorType}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                  <div className="err" />
                </div>
              </div>
              <div className="two">
                <div className="f">
                  <label htmlFor="rr">Region</label>
                  <select
                    id="rr"
                    name="region"
                    value={registrationRegion}
                    onChange={(event) => {
                      setRegistrationRegion(event.target.value);
                      setRegistrationCountry("");
                    }}
                  >
                    <option value="">Select a region</option>
                    {REGIONS.map((d) => (
                      <option key={d.id} value={d.title}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                  <div className="err" />
                </div>
                <div className="f">
                  <label htmlFor="r4">Country</label>
                  <select
                    id="r4"
                    name="country"
                    autoComplete="country-name"
                    value={registrationCountry}
                    onChange={(event) =>
                      setRegistrationCountry(event.target.value)
                    }
                    disabled={!registrationRegion}
                  >
                    <option value="">
                      {registrationRegion
                        ? "Select a country"
                        : "Select a region first"}
                    </option>
                    {[...(COUNTRIES_BY_REGION[registrationRegion] || [])]
                      .sort((left, right) => left.localeCompare(right))
                      .map((country) => (
                        <option key={country} value={country}>
                          {country}
                        </option>
                      ))}
                  </select>
                  <div className="err" />
                </div>
              </div>
              <div className="f">
                <label htmlFor="ri">Area of Interest</label>
                <select id="ri" name="interest" defaultValue="">
                  {DIV.map((d) => (
                    <option key={d.id} value={d.title}>
                      {d.title}
                    </option>
                  ))}
                </select>
                <div className="err" />
              </div>
              <div className="f">
                <label className="chk">
                  <input type="checkbox" name="consent" required />
                  <span>
                    I consent to Orvantis Financial Group using my details to
                    respond to this request, in line with the Privacy Policy.
                  </span>
                </label>
                <div className="err" />
              </div>
              <div>
                <button className="btn" type="submit">
                  Register
                </button>
              </div>
              <div className="ok" role="status">
                {formStatus.registration}
              </div>
            </form>
          </div>
        </section>
      </div>

      {/* LOGIN */}
      <div className="view" data-v="login" hidden={activeView !== "login"}>
        <div className="band">
          <div className="wrap">
            <span className="eyebrow">Client Portal</span>
            <h1>Login &amp; Create Account</h1>
            <p>Secure access to your Orvantis account.</p>
          </div>
        </div>
        <ClientLogin>
          <span className="login-kicker">New to Orvantis?</span>
          <h2>Request an account</h2>
          <p className="login-intro">
            Share your details and our team will contact you about secure
            account access.
          </p>
          <AccountRequestForm
            WHO={WHO}
            investorType={investorType}
            setInvestorType={setInvestorType}
            contactEmail={C.email}
            onAccountCreated={onAccountCreated}
          />
          <p className="login-portal-note">
            After your account is created, you will be taken to the client
            portal.
          </p>
        </ClientLogin>
      </div>

      {/* LEGAL */}
      <div className="view" data-v="legal" hidden={activeView !== "legal"}>
        <div className="band">
          <div className="wrap">
            <span className="eyebrow">Legal</span>
            <h1>Legal &amp; Disclosures</h1>
          </div>
        </div>
        <section>
          <div className="wrap legalv" style={{ maxWidth: 820 }}>
            <p>
              Placeholders: the final documents below are to be supplied before
              launch.
            </p>
            <h3>Privacy Policy</h3>
            <p>To be provided.</p>
            <h3>Terms of Use</h3>
            <p>To be provided.</p>
            <h3>Cookie Policy</h3>
            <p>To be provided.</p>
            <h3>Regulatory Disclosures</h3>
            <p>
              Regulatory and region-specific disclosures will be published here.
            </p>
          </div>
        </section>
      </div>
      {DIV.map((division) => (
        <div
          className="view"
          data-v={division.id}
          hidden={activeView !== division.id}
          key={division.id}
        >
          <div className="band" style={{ backgroundImage: `linear-gradient(90deg, rgba(5, 18, 34, .84), rgba(5, 18, 34, .56)), url(${division.img})` }}>
            <div className="wrap">
              <span className="eyebrow">What We Do</span>
              <h1>{division.title}</h1>
              <p>{division.lead}</p>
              <div className="btns">
                <button
                  className="btn"
                  type="button"
                  onClick={() => {
                    setEnquiryDepartment(division.department);
                    go("enquiries");
                  }}
                >
                  Enquire Now
                </button>
                <button
                  className="btn ghost"
                  type="button"
                  onClick={() => go("login")}
                >
                  Register Interest
                </button>
              </div>
            </div>
          </div>
          <section>
            <div className="wrap split">
              <div>
                <span className="eyebrow">Overview</span>
                <h2>{division.headline}</h2>
              </div>
              <div>
                <p className="division-overview-copy">{division.overview}</p>
                <ul className="list">
                  {division.focus.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </div>
            {division.loanPrograms && (
              <div className="wrap loan-programs-block">
                <span className="eyebrow">Loan categories</span>
                <div className="loan-program-grid">
                  {division.loanPrograms.map(([id, title, description]) => (
                    <article className="loan-program-card" id={id} key={id}>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </section>
          <section className={`mist ${division.id === "loans" ? "loan-capabilities" : division.id === "private-equity" ? "private-equity-capabilities" : ""}`}>
            <div className="wrap">
              <span className="eyebrow">Capabilities</span>
              <h2>What we offer</h2>
              <div className="divs">
                {division.services.map(([title, description], index) => (
                  <article className="divCard" key={title}>
                    <div className="ic">
                      {ICONS[ICON_ORDER[index % ICON_ORDER.length]]}
                    </div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
          {division.steps && (
            <section className="process-section">
              <div className="wrap">
                <span className="eyebrow">
                  {division.id === "loans" ? "How It Works" : "Our Approach"}
                </span>
                <h2>
                  {division.id === "loans"
                    ? "A simple, transparent process"
                    : "How it works"}
                </h2>
                <div className="steps process-grid">
                  {division.steps.map(([title, description], index) => (
                    <article key={title}>
                      <i>{String(index + 1).padStart(2, "0")}</i>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}
          <section className="navy">
            <div className="wrap split">
              <div>
                <span className="eyebrow">Who It Serves</span>
                <h2>Built for you</h2>
              </div>
              <div>
                <ul className="list">
                  {division.served.map((group) => (
                    <li key={group}>{group}</li>
                  ))}
                </ul>
                <button
                  className="btn"
                  type="button"
                  onClick={() => {
                    setEnquiryDepartment(division.department);
                    go("enquiries");
                  }}
                >
                  Speak to our team
                </button>
                {division.note && <p className="note">{division.note}</p>}
              </div>
            </div>
          </section>
        </div>
      ))}
      {WHO.map((audience) => (
        <div
          className="view"
          data-v={`who-${audience.id}`}
          hidden={activeView !== `who-${audience.id}`}
          key={audience.id}
        >
          <div className="band" style={{ backgroundImage: `linear-gradient(90deg, rgba(5, 18, 34, .84), rgba(5, 18, 34, .56)), url(${audience.img})` }}>
            <div className="wrap">
              <span className="eyebrow">Who We Serve</span>
              <h1>{audience.title}</h1>
              <p>{audience.lead}</p>
              <div className="btns">
                <a
                  className="btn"
                  href="#login"
                  onClick={() => setInvestorType(audience.investorType)}
                >
                  Register Interest
                </a>
                <button
                  className="btn ghost"
                  type="button"
                  onClick={() => go("enquiries")}
                >
                  Make an Enquiry
                </button>
              </div>
            </div>
          </div>
          <section>
            <div className="wrap split">
              <div>
                <span className="eyebrow">You May Represent or Be</span>
                <h2>Is this you?</h2>
              </div>
              <div>
                <ul className="list">
                  {audience.audience.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
          <section className="mist">
            <div className="wrap">
              <span className="eyebrow">How We Can Help</span>
              <h2>Relevant Businesses</h2>
              <div className="divs">
                {audience.related.map((id, index) => {
                  const division = DIV.find((item) => item.id === id);
                  return division ? (
                    <article className="divCard" key={id}>
                      <div className="ic">
                        {ICONS[ICON_ORDER[index % ICON_ORDER.length]]}
                      </div>
                      <h3>{division.title}</h3>
                      <p>{division.blurb}</p>
                      <a
                        href={`#${id}`}
                        onClick={(event) => {
                          event.preventDefault();
                          go(id);
                        }}
                      >
                        Explore
                      </a>
                    </article>
                  ) : null;
                })}
              </div>
            </div>
          </section>
        </div>
      ))}
      <LoanCategoryPages
        activeView={activeView}
        DIV={DIV}
        setEnquiryDepartment={setEnquiryDepartment}
        go={go}
      />
    </main>
  );
}
