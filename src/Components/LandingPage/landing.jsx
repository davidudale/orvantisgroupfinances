import { useTranslation } from 'react-i18next'
import Copy from '../../i18n/Copy.jsx'
import { useEffect, useState } from 'react';
import Header from './LandingComponent/Header.jsx';
import LandingViews from './LandingComponent/LandingViews.jsx';
import NewsletterBand from './LandingComponent/NewsletterBand.jsx';
import SiteFooter from './LandingComponent/SiteFooter.jsx';
import LandingDialogs from './LandingComponent/LandingDialogs.jsx';
import ChatAssistant from './LandingComponent/ChatAssistant.jsx';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../Auth/firebase.js';
import gabrielNoah from '../../assets/gabriel-noah.jpg';
import tonyAksel from '../../assets/tony-aksel.jpg';
import christopherEverett from '../../assets/christopher-everett.jpg';
import alainLeeWang from '../../assets/alain-lee-wang.jpg';
import sarahWilson from '../../assets/sarah-wilson.jpg';
import sophiaHarris from '../../assets/sophia-harris.jpg';
import heroBuilding from '../../assets/hero-building.jpg';
import boardroomImage from '../../assets/boardroom.jpg';
import officeImage from '../../assets/office.jpg';
import serviceImage from '../../assets/service.jpg';
import projectsImage from '../../assets/projects.jpg';
import urbanDevelopmentImage from '../../assets/1.jpeg';
import residentialDevelopmentImage from '../../assets/2.jpeg';
import developmentTransformationImage from '../../assets/3.jpeg';
import COUNTRIES_BY_REGION from './countriesByRegion.js';

const C = {
  email: 'Finance@orvantisfinancialgroup.com',
  offices: [
    { city: 'New York', country: 'United States', address: '1 Bryant Park, New York, NY 10036 USA', phone: '+1 (305) 697-3447' },
    { city: 'London', country: 'United Kingdom', address: 'Queen Victoria St, London EC4N 4TQ, United Kingdom', phone: '+44 7847 110180' },
    { city: 'Sydney', country: 'Australia', address: '2 Chifley Square, Sydney NSW 2000, Australia', phone: '+61 4808 95661' },
  ],
  presence: 'Branches and partners across Europe, Asia, the Middle East, Canada and the United States',
  heroP: 'Building a diversified financial group focused on strategic investments, responsible financial practices, and sustainable long-term value creation.',
  introP: 'Orvantis Financial Group is a diversified financial holding company with specialized businesses across investment management, private equity, wealth management, financial advisory, capital partnerships and responsible lending.',
  philP: 'We believe lasting value comes from disciplined financial thinking, responsible business practices, innovation and partnerships built to last.',
  aboutP: `Orvantis Financial Group is a diversified financial holding company, with branches and partners across Europe, Asia, the Middle East, Canada and the United States. We are building a group with an international outlook, a disciplined approach to capital and a commitment to responsible, transparent business.

Orvantis Financial Group provides financial solutions for individuals and businesses through increased access to funding, portfolio management expertise and investment opportunities. We are dedicated to making financing more accessible through a customer-focused approach tailored to different needs.

We aim to combine technology with experienced professionals and careful industry analysis. Our approach brings together investment and financing opportunities intended to create value for clients and stakeholders. Through real estate assets, NGO collaborations and portfolio companies, we support opportunities for long-term growth while contributing to the communities we serve.`,
  vis: 'To become a globally respected financial group recognized for integrity, innovation, strategic excellence, and sustainable value creation.',
  mis: 'To develop responsible financial businesses and strategic investment opportunities that empower clients, strengthen enterprises, and contribute to long-term economic growth.',
  departments: ['General Corporate Enquiries', 'Investment Management', 'Private Equity', 'Wealth Management', 'Financial Advisory', 'Capital Partnerships', 'Loan Services', 'Media and Communications', 'Careers', 'Other'],
  values: ['Integrity', 'Excellence', 'Innovation', 'Responsibility', 'Transparency', 'Strategic Partnership'],
  history: [
    ['Date to be added', 'Founding of Orvantis Financial Group', 'Add the founding story, the year and the founders.'],
    ['Date to be added', 'Headquarters established in Turkey', 'Add when and how the headquarters was set up.'],
    ['Date to be added', 'Growth across regions', 'Add the branches and partnerships established across Europe, Asia, the Middle East, Canada and the United States.'],
  ],
  engagements: [
  ],
};

const DIV = [
  { id: 'loans', title: 'Loan Services', department: 'Loan Services', img: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&q=80', blurb: 'Responsible lending for individuals, entrepreneurs and businesses.', lead: 'Responsible lending designed to help individuals, entrepreneurs and businesses grow with confidence.', headline: 'Accessible, responsibly structured financing', overview: 'Orvantis Loan Services provides accessible, responsibly structured financing. We assess each request carefully, explain terms clearly and support clients throughout the life of a loan.', loanPrograms: [
    ['humanitarian-loan', 'Humanitarian Aid', `Through our collaboration with the European Commission, the United Nations Development Programme (UNDP) and other international development organisations, we aim to support economic recovery, small-scale businesses, agricultural enterprises, poverty reduction and sustainable community development.

To advance these objectives, the organising committee has allocated substantial financial resources, mobilised through international funding, investments, development loans and donations, to support eligible individuals and organisations.`],
    ['business-loan', 'Business Loans', 'Business loan options include working capital, investment and project finance. We also provide financing for entrepreneurs and personal needs.'],
  ], focus: ['Clear terms explained in plain language', 'Responsible lending and affordability checks', 'Fair, transparent and accountable practices'], services: [['Business Loans', 'Financing for growth, equipment and expansion.'], ['Working Capital', 'Flexible funding to support day-to-day operations.'], ['Investment & Project Finance', 'Funding structured around specific projects and assets.'], ['Entrepreneur & Personal Finance', 'Tailored financing for individuals and founders.']], steps: [['Enquire', 'Tell us what you need and why.'], ['Assessment', 'We review your request and circumstances carefully.'], ['Proposal', 'You receive clear terms in writing before any commitment.'], ['Support', 'Ongoing help throughout the life of your loan.']], served: ['Businesses and entrepreneurs', 'Individuals and families', 'Partners and intermediaries'], note: 'All lending is subject to credit assessment, approval and applicable law. Terms, rates and eligibility will be confirmed in writing. Borrow only what you can afford to repay.' },
  { id: 'asset-management', title: 'Asset Management', department: 'Investment Management', img: 'https://images.unsplash.com/photo-1590283603030-2c4f37c5e5c3?w=1200&q=80', blurb: 'Disciplined investment management and portfolio strategies for institutions, intermediaries and private clients.', lead: 'Integrated investment solutions designed to help clients pursue their long-term financial goals.', headline: 'Investment solutions built around your objectives', overview: 'Orvantis Asset Management is the group’s investment management arm, designed to deliver disciplined portfolio strategies for institutions, intermediaries and private clients.', focus: ['Diversified portfolio construction across asset classes', 'Risk-aware allocation and ongoing monitoring', 'Transparent reporting and clear communication'], services: [['Public Markets Investing', 'Diversified strategies across equities, fixed income and multi-asset portfolios, built around client objectives.'], ['Alternative Investments', 'Access to private-market opportunities that can complement traditional portfolios.'], ['Portfolio Solutions', 'Customized allocation and risk frameworks for institutions and private clients.'], ['Real Estate Investment', 'Income-focused property investment designed to diversify portfolios and build long-term value.'], ['Responsible Investing', 'Governance and risk awareness integrated into every stage of the investment process.']], steps: [['Research', 'Independent analysis of markets, sectors and individual opportunities.'], ['Construction', 'Portfolios shaped around goals, time horizon and risk tolerance.'], ['Risk Management', 'Continuous monitoring of exposures, liquidity and downside risk.'], ['Review & Reporting', 'Regular, clear reporting and reviews as objectives evolve.']], served: ['Institutional investors', 'Financial intermediaries', 'Private clients'], note: 'Capital is at risk. Nothing here is an offer or investment advice.' },
  { id: 'private-equity', title: 'Private Equity', department: 'Private Equity', img: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&q=80', blurb: 'Private-market investment and strategic business opportunities.', lead: 'Long-term private-market investing alongside management teams building lasting businesses.', headline: 'Patient capital for businesses with potential', overview: 'Orvantis Private Equity pursues private-market investments and strategic business opportunities, working alongside management teams to build lasting value.', focus: ['Selective, long-term investments', 'Active partnership with management', 'Disciplined entry and exit planning'], services: [['Growth Capital', 'Funding for established businesses with clear expansion plans.'], ['Strategic Investments', 'Partnerships that bring capital and long-term support to promising enterprises.'], ['Value Creation', 'Operational and strategic guidance to strengthen performance.']], served: ['Institutional investors', 'Founders and business owners', 'Strategic partners'], note: 'Capital is at risk.' },
  { id: 'wealth-management', title: 'Wealth Management', department: 'Wealth Management', img: 'https://images.unsplash.com/photo-1579621970795-f87f9a54cddb?w=1200&q=80', blurb: 'Private client financial planning and wealth services.', lead: 'Personal financial planning built on trust, discretion and long-term relationships.', headline: 'Wealth planning that fits your life', overview: 'Orvantis Wealth Management provides private client financial planning and wealth services built on trust, discretion and long-term relationships.', focus: ['Goals-based financial planning', 'Personalized portfolio guidance', 'Ongoing review as life and markets change'], services: [['Financial Planning', 'Clear plans aligned with personal and family goals.'], ['Portfolio Guidance', 'Diversified approaches matched to risk tolerance.'], ['Wealth Preservation', 'Thoughtful strategies to protect and pass on wealth.']], served: ['Individuals and families', 'Professionals and entrepreneurs'], note: 'Capital is at risk.' },
  { id: 'financial-advisory', title: 'Financial Advisory', department: 'Financial Advisory', img: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&q=80', blurb: 'Corporate financial advisory and strategic financial solutions.', lead: 'Practical corporate financial advice for businesses and institutions.', headline: 'Advice that supports sound decisions', overview: 'Driven by the desire to see our customers grow and reduce their proclivity for errors, we provide financial advisory services for small, medium and large-scale enterprise that spans through feasibility studies, business plans, market analysis, project monitoring& evaluation and economic analysis.', focus: ['Strategic and financial planning support', 'Transaction and partnership guidance', 'Practical, independent-minded advice'], services: [['Corporate Finance Advice', 'Support with funding decisions and capital structure.'], ['Strategic Solutions', 'Guidance on growth, restructuring and partnerships.'], ['Business Planning', 'Financial plans and models that support sound decisions.']], served: ['Businesses and corporates', 'Institutions', 'Entrepreneurs'] },
  { id: 'capital-partners', title: 'Capital Partners', department: 'Capital Partnerships', img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80', blurb: 'Strategic capital investments and financing opportunities.', lead: 'Strategic capital and financing alongside trusted partners.', headline: 'Capital with a partnership mindset', overview: 'Orvantis Capital Partners focuses on strategic capital investments and financing opportunities alongside trusted partners.', focus: ['Co-investment with aligned partners', 'Structured financing opportunities', 'Cross-border opportunity sourcing'], services: [['Strategic Capital', 'Long-term capital for businesses with clear potential.'], ['Financing Solutions', 'Flexible structures that fit the opportunity.'], ['Partner Network', 'Relationships across Europe, Asia, the Middle East, Canada and the United States.']], served: ['Strategic partners', 'Institutional investors', 'Businesses seeking capital'], note: 'Capital is at risk.' },
];

const WHO = [
  { id: 'institutional', title: 'Institutional Investors', investorType: 'Institutional Investor', img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80', blurb: 'Pension and retirement funds, insurers, foundations, endowments and family offices.', lead: 'Disciplined investment partnership, clear reporting and long-term thinking for institutions.', audience: ['Pension and retirement funds', 'Insurers', 'Foundations and endowments', 'Family offices'], related: ['asset-management', 'private-equity', 'capital-partners'] },
  { id: 'intermediaries', title: 'Financial Intermediaries', investorType: 'Financial Intermediary', img: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200&q=80', blurb: 'Independent advisers, wealth managers, private banks, brokers and dealers.', lead: 'A dependable partner for advisers and intermediaries who serve their own clients.', audience: ['Independent advisers', 'Wealth managers', 'Private banks', 'Brokers and dealers'], related: ['asset-management', 'wealth-management', 'financial-advisory'] },
  { id: 'business', title: 'Businesses & Entrepreneurs', investorType: 'Business or Entrepreneur', img: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80', blurb: 'Growing companies, founders and entrepreneurs, corporate treasuries and prospective partners.', lead: 'Finance, advice and strategic partners for companies, founders and entrepreneurs.', audience: ['Growing companies seeking finance', 'Founders and entrepreneurs', 'Corporate treasuries', 'Prospective partners'], related: ['loans', 'financial-advisory', 'capital-partners', 'private-equity'] },
  { id: 'private', title: 'Private Clients', investorType: 'Private Client', img: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1200&q=80', blurb: 'Individuals planning for the long term, families and professionals building savings.', lead: 'Planning, protecting and growing wealth for individuals and families.', audience: ['Individuals planning for the long term', 'Families', 'Professionals building savings'], related: ['wealth-management', 'asset-management', 'loans'] },
];

const ART = [
  { tag: 'Investment Perspectives', title: 'Insight title placeholder', date: 'Date to be added', img: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&q=80', body: 'A short introduction to your first published perspective.' },
  { tag: 'Corporate Announcements', title: 'Announcement title placeholder', date: 'Date to be added', img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80', body: 'A short introduction to your first company announcement.' },
  { tag: 'Research', title: 'Research title placeholder', date: 'Date to be added', img: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&q=80', body: 'A short introduction to your first research publication.' },
];

const FAQ = [
  { category: 'About Orvantis', items: [
    { q: 'What is Orvantis Financial Group?', a: 'A diversified financial holding company with specialized businesses in investment management, private equity, wealth management, financial advisory, capital partnerships and loan services.' },
    { q: 'How can I contact the company?', a: `Email ${C.email} or use the form on the Enquiries page.` },
  ] },
  { category: 'Loans', items: [
    { q: 'Does Orvantis offer loans?', a: 'Loan Services is one of our businesses. Contact us to discuss your needs.' },
    { q: 'What affects whether a loan is approved?', a: 'All lending is subject to credit assessment, affordability checks and applicable law. Terms are confirmed in writing before any commitment.' },
  ] },
  { category: 'Partnerships', items: [
    { q: 'How can my company establish a partnership?', a: 'Send an enquiry describing your organization and the partnership you have in mind.' },
    { q: 'Does Orvantis consider strategic investment opportunities?', a: 'Yes. Strategic investment and capital partnerships are part of our business. Share your proposal and our team will review it.' },
  ] },
  { category: 'Accounts & Careers', items: [
    { q: 'How do I create an account?', a: 'Use Create Account to request one. The secure client portal is not live yet, and we will email you when it opens.' },
    { q: 'How can I apply for employment?', a: `Email your CV and a short introduction to ${C.email}.` },
  ] },
  { category: 'General Enquiries', items: [
    { q: 'How long does it take to receive a response?', a: 'We aim to respond as promptly as possible. Response times may vary.' },
    { q: 'How can I request additional corporate information?', a: `Email ${C.email} with your request.` },
    { q: 'How can I join the newsletter?', a: 'Subscribe using the Market Insights in Your Inbox form in the footer.' },
  ] },
];

const LEADERS = [
  { id: 'l1', name: 'Mr. Gabriel Noah', role: 'Co-Founder & Chief Executive Officer', dept: 'Executive Leadership', img: gabrielNoah,
    focus: "Investment | Financial Services | Strategic Business Development",
    bio: [
      "Mr. Gabriel Noah is a Turkish business executive born in 1969 and serves as Co-Founder and Chief Executive Officer of an investment and financial services company.",
      "As one of the company's founding leaders, Mr. Noah plays an important role in defining its corporate vision, establishing strategic priorities, and guiding its long-term development. His professional interests center on investment opportunities, financial solutions, responsible lending, and international business development.",
      "He is passionate about creating financial opportunities for individuals, entrepreneurs, and businesses through responsible investment strategies and accessible financial services."
    ],
    responsibilities: [
      "Providing strategic direction and executive leadership.",
      "Overseeing corporate operations and business development.",
      "Identifying investment opportunities and potential partnerships.",
      "Supporting responsible lending and financial service initiatives.",
      "Building relationships with international business partners.",
      "Promoting transparency, accountability, and sustainable growth."
    ],
    philosophy: [
      "Mr. Noah believes that successful financial institutions are built on trust, integrity, professionalism, and responsible financial management.",
      "His leadership philosophy emphasizes long-term relationships, innovative thinking, effective management, and a commitment to delivering meaningful value to clients and business partners."
    ],
    vision: [
      "His vision is to contribute to a modern and accessible financial services industry by supporting responsible investment opportunities and developing financial solutions that serve individuals and businesses.",
      "Through his role as Co-Founder and CEO, he remains focused on strengthening the company's position, expanding its business network, and building a sustainable foundation for future growth."
    ],
    details: {
      "Nationality": "Turkish",
      "Year of Birth": "1969",
      "Industry": "Investment & Financial Services",
      "Areas of Focus": "Investment, Loan Services, Financial Solutions, Corporate Strategy, and International Business Development."
    },
    tag: "Executive Leadership | Corporate Governance | Sustainable Financial Growth",
  },
  { id: 'l2', name: 'Mr. Tony Aksel', role: 'Managing Director', dept: 'Corporate Management', img: tonyAksel,
    focus: "Corporate Leadership | Investment Management | Business Development",
    bio: [
      "Mr. Tony Aksel is a Polish business executive born in 1971, serving as Managing Director of an investment and financial services company.",
      "In his leadership role, he is responsible for overseeing the company's strategic operations, directing business activities, strengthening corporate partnerships, and supporting long-term organizational growth.",
      "He is committed to effective management, strategic planning, and maintaining high standards of professionalism and accountability. His leadership approach emphasizes business development, operational excellence, and sustainable financial growth."
    ],
    responsibilities: [
      "Directing the company's overall business operations.",
      "Implementing corporate strategies and development plans.",
      "Supervising management teams and departmental performance.",
      "Establishing and maintaining business partnerships.",
      "Identifying opportunities for expansion and growth.",
      "Supporting corporate governance and operational efficiency."
    ],
    details: {
      "Nationality": "Polish",
      "Year of Birth": "1971",
      "Industry": "Investment & Financial Services",
      "Areas of Focus": "Corporate Management, Strategic Planning, Business Development, and Investment Operations."
    },
    tag: "Strategic Leadership | Business Excellence | Sustainable Growth",
  },
  { id: 'l3', name: 'Mr. Christopher Everett', role: 'Chief Financial Officer (CFO)', dept: 'Investment and Finance', img: christopherEverett,
    focus: "Financial Management | Corporate Finance | Investment Strategy",
    bio: [
      "Mr. Christopher Everett is an American business professional born in 1967, serving as Chief Financial Officer (CFO) of an investment and financial services company.",
      "In his executive role, he is responsible for overseeing the company's financial operations, managing financial planning, monitoring budgets, and supporting strategic financial decisions. He plays an important role in promoting financial accountability, transparency, and sustainable business growth.",
      "His professional approach emphasizes sound financial management, effective risk assessment, responsible resource allocation, and strong corporate financial governance."
    ],
    responsibilities: [
      "Overseeing corporate financial operations.",
      "Managing financial planning and budgeting.",
      "Monitoring financial performance and reporting.",
      "Supporting investment and financial strategies.",
      "Evaluating financial risks and opportunities.",
      "Promoting financial accountability and compliance."
    ],
    details: {
      "Nationality": "American",
      "Year of Birth": "1967",
      "Industry": "Investment & Financial Services",
      "Areas of Focus": "Financial Management, Corporate Finance, Budgeting, Financial Planning, and Risk Management."
    },
    tag: "Financial Integrity | Strategic Planning | Sustainable Growth",
  },
  { id: 'l4', name: 'Mr. Alain Lee Wang', role: 'Investment Director', dept: 'Investment and Finance', img: alainLeeWang,
    focus: "Investment Strategy | Portfolio Management | Financial Development",
    bio: [
      "Mr. Alain Lee Wang is a Hong Kong business professional born in 1967, serving as Investment Director at an investment and financial services company.",
      "In his executive role, he focuses on guiding investment strategies, evaluating potential investment opportunities, overseeing investment activities, and supporting the company's long-term financial objectives.",
      "He is committed to strategic investment planning, responsible capital allocation, and identifying opportunities that contribute to sustainable business growth. His professional approach emphasizes informed decision-making, financial discipline, and effective investment management."
    ],
    responsibilities: [
      "Developing and overseeing investment strategies.",
      "Evaluating potential investment opportunities.",
      "Monitoring investment performance and portfolios.",
      "Assessing financial risks and market opportunities.",
      "Supporting capital allocation decisions.",
      "Building strategic relationships with investment partners."
    ],
    details: {
      "Nationality": "Hong Kong",
      "Year of Birth": "1967",
      "Industry": "Investment & Financial Services",
      "Areas of Focus": "Investment Strategy, Portfolio Management, Capital Allocation, Financial Analysis, and Risk Assessment."
    },
    tag: "Investment Excellence | Strategic Vision | Sustainable Financial Growth",
  },
  { id: 'l5', name: 'Ms. Sarah Wilson', role: 'Operations Manager', dept: 'Operations', img: sarahWilson,
    focus: "Operations Management | Business Administration | Corporate Strategy",
    bio: [
      "Sarah Wilson is a Malaysian business professional born in 1990, serving as Operations Manager at an investment and financial services company.",
      "She is responsible for coordinating daily business operations, improving organizational efficiency, supervising operational activities, and ensuring that company procedures are carried out effectively.",
      "With a strong commitment to professionalism, teamwork, and organizational excellence, Sarah focuses on maintaining operational standards, supporting departmental collaboration, and contributing to the company's overall business objectives."
    ],
    responsibilities: [
      "Managing daily company operations.",
      "Coordinating departments and administrative activities.",
      "Monitoring operational performance and efficiency.",
      "Supporting management decisions and business strategies.",
      "Maintaining professional standards and internal procedures."
    ],
    details: {
      "Nationality": "Malaysian",
      "Year of Birth": "1990",
      "Industry": "Investment & Financial Services",
      "Areas of Focus": "Operations Management, Administration, Business Coordination, and Organizational Development."
    },
    tag: "Professional Excellence | Operational Efficiency | Corporate Growth",
  },
  { id: 'l6', name: 'Ms. Sophia Harris', role: 'Administrative Officer', dept: 'Administration', img: sophiaHarris,
    focus: "Office Administration | Corporate Support | Business Coordination",
    bio: [
      "Ms. Sophia Harris serves as Administrative Officer at an investment and financial services company. She plays an important role in supporting daily administrative operations, coordinating office activities, maintaining company records, and ensuring smooth communication across departments.",
      "She is committed to professionalism, organization, confidentiality, and effective administrative support. Her responsibilities contribute to maintaining an efficient working environment and supporting the company's overall operational objectives."
    ],
    responsibilities: [
      "Managing daily administrative activities.",
      "Maintaining company documents and records.",
      "Coordinating internal communications and correspondence.",
      "Supporting meetings and business arrangements.",
      "Assisting management and departmental teams.",
      "Ensuring efficient office organization and administration."
    ],
    details: {
      "Industry": "Investment & Financial Services",
      "Areas of Focus": "Office Administration, Documentation, Business Coordination, and Corporate Support."
    },
    tag: "Professionalism | Organization | Operational Excellence",
  },
];

const CLIENTS = [
  { title: 'Institutional Investors', blurb: 'Pension funds, insurers, foundations and endowments seeking disciplined strategies, careful risk oversight and clear reporting.', image: boardroomImage, imageAlt: 'Business leaders meeting in a modern boardroom' },
  { title: 'Corporate Clients', blurb: 'Established companies and growing businesses looking for financing, financial advice and long-term investment partners.', image: officeImage, imageAlt: 'Professionals working in a modern office' },
  { title: 'Private Clients', blurb: 'Individuals, families and professionals seeking thoughtful planning and wealth solutions shaped around their goals.', image: serviceImage, imageAlt: 'Client service team supporting customers in an office' },
  { title: 'Strategic Partners', blurb: 'Co-investors, intermediaries and organizations exploring responsible opportunities to work together.', image: projectsImage, imageAlt: 'Team reviewing project and financial information together' },
];

const REGIONS = [
  { id: 'europe', title: 'Europe', blurb: 'Regional coverage and partnerships across Europe.' },
  { id: 'uk', title: 'UK', blurb: 'Regional coverage and partnerships across the United Kingdom.' },
  { id: 'north-america', title: 'North America', blurb: 'Regional coverage and partnerships across North America.' },
  { id: 'south-america', title: 'South America', blurb: 'Regional coverage and partnerships across South America.' },
  { id: 'middle-east', title: 'Middle East', blurb: 'Regional coverage and partnerships across the Middle East.' },
  { id: 'asia', title: 'Asia', blurb: 'Regional coverage and partnerships across Asia.' },
  { id: 'pacific', title: 'Pacific', blurb: 'Regional coverage and partnerships across the Pacific.' },
  { id: 'africa', title: 'Africa', blurb: 'Regional coverage and partnerships across Africa.' },
];

const MAIN_NAV = [
  { id: 'home', label: 'Home' },
  { id: 'what-we-do', label: 'What We Do', dropdown: ['loans','asset-management', 'private-equity', 'wealth-management', 'financial-advisory', 'capital-partners'] },
  { id: 'who-we-serve', label: 'Who We Serve' },
  { id: 'insights', label: 'Insights' },
  { id: 'about', label: 'About Us', sub: ['about', 'leadership', 'history', 'clients', 'locations'] },
  { id: 'careers', label: 'Careers' },
  { id: 'enquiries', label: 'Enquiries' },
  { id: 'faq', label: 'FAQ' },
];

const UTILITY_VIEWS = ['login', 'register', 'legal'];
const LOAN_CATEGORY_VIEWS = ['humanitarian-loan', 'business-loan'];
const NAV_CHILD_LABELS = {
  'asset-management': 'Asset Management',
  'private-equity': 'Private Equity',
  'wealth-management': 'Wealth Management',
  'financial-advisory': 'Financial Advisory',
  'capital-partners': 'Capital Partners',
  loans: 'Loan Services',
  leadership: 'Leadership',
  history: 'Our History',
  clients: 'Clients & Engagements',
  locations: 'Locations',
};
const NAV_NESTED_CHILDREN = {
  loans: [
    { id: 'humanitarian-loan', label: 'Humanitarian Aid' },
    { id: 'business-loan', label: 'Business Loan' },
  ],
};

const isValidView = (id) => MAIN_NAV.some((item) => item.id === id || item.sub?.includes(id)) || DIV.some((item) => item.id === id) || WHO.some((item) => `who-${item.id}` === id) || UTILITY_VIEWS.includes(id) || LOAN_CATEGORY_VIEWS.includes(id);

function icon(path) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d={path} /></svg>;
}

const ICONS = {
  globe: icon('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M2 12h20M12 2c2.5 3 4 6.5 4 10s-1.5 7-4 10c-2.5-3-4-6.5-4-10s1.5-7 4-10'),
  shield: icon('M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6z'),
  trend: icon('M3 17l6-6 4 4 8-8M21 7v5h-5'),
  users: icon('M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75'),
  target: icon('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4'),
  book: icon('M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15zM4 19.5V22h15'),
};
const ICON_ORDER = ['globe', 'shield', 'trend', 'users', 'target', 'book'];
const SITE_IMAGES = {
  about: [
    { src: heroBuilding, alt: 'Orvantis Financial Group headquarters' },
    { src: boardroomImage, alt: 'Orvantis boardroom' },
    { src: serviceImage, alt: 'Orvantis client service team' },
  ],
  projects: [
    { src: urbanDevelopmentImage, alt: 'Urban development model displayed with Orvantis Financial Group branding', caption: 'Urban development planning', objectPosition: 'center 25%' },
    { src: residentialDevelopmentImage, alt: 'Residential high-rise development displayed with Orvantis Financial Group branding', caption: 'Residential property development', objectPosition: 'center 42%' },
    { src: projectsImage, alt: 'Project team reviewing financial performance', caption: 'Project and investment analysis' },
    { src: officeImage, alt: 'Professionals working together in a modern office', caption: 'Business collaboration' },
    { src: developmentTransformationImage, alt: 'Before-and-after visualization of a commercial building development', caption: 'Commercial development: before and after', objectPosition: 'center', fit: 'contain' },
  ],
  development: {
    src: developmentTransformationImage,
    alt: 'Before-and-after visualization of a commercial building development',
    caption: 'Commercial development: before and after',
    fit: 'contain',
  },
};

const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export default function LandingPage() {
  const { t } = useTranslation()
  const [currentUser, setCurrentUser] = useState(null);
  const [signingOut, setSigningOut] = useState(false);
  const [authActionError, setAuthActionError] = useState('');
  const [activeView, setActiveView] = useState(() => {
    const initialView = (window.location.hash || '#home').slice(1);
    return isValidView(initialView) ? initialView : 'home';
  });
  const [deptFilter, setDeptFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [profile, setProfile] = useState(null);
  const [showRegionDialog, setShowRegionDialog] = useState(false);
  const [regionLabel, setRegionLabel] = useState(() => {
    try {
      const savedRegion = localStorage.getItem('oreg');
      return REGIONS.some(region => region.title === savedRegion) ? savedRegion : 'Global';
    } catch {
      return 'Global';
    }
  });
  const [cookieVisible, setCookieVisible] = useState(() => {
    try {
      return !localStorage.getItem('orvantis-cookie');
    } catch {
      return true;
    }
  });
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [formStatus, setFormStatus] = useState({});
  const [enquiryDepartment, setEnquiryDepartment] = useState('');
  const [investorType, setInvestorType] = useState('');
  const [registrationRegion, setRegistrationRegion] = useState('');
  const [registrationCountry, setRegistrationCountry] = useState('');

  useEffect(() => onAuthStateChanged(auth, (user) => {
    setCurrentUser(user ? { ...user } : null);
    setAuthActionError('');
  }), []);

  const handleSignOut = async () => {
    setSigningOut(true);
    setAuthActionError('');
    try {
      await signOut(auth);
    } catch {
      setAuthActionError('Unable to sign out. Please try again.');
    } finally {
      setSigningOut(false);
    }
  };

  const go = (id) => {
    const nextView = isValidView(id) ? id : 'home';
    setActiveView(nextView);
    setShowMobileMenu(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    window.history.replaceState(null, '', `#${nextView}`);
  };

  useEffect(() => {
    const onHashChange = () => {
      const hashView = (window.location.hash || '#home').slice(1);
      if (isValidView(hashView)) setActiveView(hashView);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.querySelectorAll('.view').forEach((view) => {
      const isActive = view.dataset.v === activeView;
      view.hidden = !isActive;
      if (isActive) {
        view.classList.add('reveal');
        window.setTimeout(() => view.classList.add('in'), 30);
      }
    });
  }, [activeView]);

  useEffect(() => {
    if (!showMobileMenu) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setShowMobileMenu(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showMobileMenu]);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const filteredLeaders = LEADERS.filter((leader) =>
    (deptFilter === 'All' || leader.dept === deptFilter) &&
    `${leader.name} ${leader.role} ${leader.dept}`.toLowerCase().includes(search)
  );

  const submitForm = async (event, formName) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (form.querySelector('[name="bot-field"]')?.value) return;
    setFormStatus((status) => ({ ...status, [formName]: '' }));
    let isValid = true;

    form.querySelectorAll('[required]').forEach((field) => {
      const error = field.closest('.f')?.querySelector('.err');
      if (error) error.textContent = '';
      const value = field.type === 'checkbox' ? field.checked : field.value.trim();
      if (!value) {
        isValid = false;
        if (error) error.textContent = 'This field is required.';
      } else if (field.type === 'email' && !validEmail(value)) {
        isValid = false;
        if (error) error.textContent = 'Enter a valid email.';
      }
    });
    if (!isValid) return;

    const data = new FormData(form);
    const body = new URLSearchParams(data).toString();
    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      if (!response.ok) throw new Error('Form submission failed');
      setFormStatus((status) => ({ ...status, [formName]: 'Thank you. Your message has been received.' }));
      form.reset();
      if (formName === 'enquiry') setEnquiryDepartment('');
    } catch {
      window.location.href = `mailto:${C.email}?subject=${encodeURIComponent(formName)}&body=${encodeURIComponent(body)}`;
    }
  };

  const poster = (item) => (
    <article key={item.id} className="poster" tabIndex={0} onClick={() => go('what-we-do')} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); go('what-we-do'); } }}>
      <img src={item.img} alt={item.title} loading="lazy" />
      <div className="cap"><span className="cat">{t(item.title)}</span><h3>{t(item.title)}</h3><p><Copy>{item.blurb}</Copy></p></div>
    </article>
  );

  const divCard = (item, index) => (
    <article key={item.id || item.title} className="divCard">
      <div className="ic">{ICONS[ICON_ORDER[index % ICON_ORDER.length]]}</div>
      <h3>{t(item.title)}</h3><p><Copy>{item.blurb}</Copy></p>
      <a href={`#${DIV.some(division => division.id === item.id) ? item.id : `who-${item.id}`}`} onClick={(event) => { event.preventDefault(); go(DIV.some(division => division.id === item.id) ? item.id : `who-${item.id}`); }} aria-label={`Explore ${item.title}`}>{t("Explore")}</a>
    </article>
  );

  const artCard = (article) => (
    <article key={article.title} className="art">
      <img src={article.img} alt={article.title} loading="lazy" />
      <div className="c"><span className="tag">{article.tag}</span><h3>{article.title}</h3><p>{article.body.slice(0, 120)}…</p></div>
    </article>
  );

  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <symbol id="logo" viewBox="0 0 336 76">
          <defs>
            <linearGradient id="sil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f2f3f4" /><stop offset="1" stopColor="#9fa2a8" /></linearGradient>
            <linearGradient id="bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#087FE5" /><stop offset="1" stopColor="#05407a" /></linearGradient>
          </defs>
          <circle cx="36" cy="36" r="25" fill="none" stroke="url(#sil)" strokeWidth="8" />
          <rect x="27" y="40" width="9" height="22" fill="url(#bl)" /><rect x="39" y="32" width="9" height="30" fill="url(#bl)" /><rect x="51" y="22" width="9" height="40" fill="url(#bl)" />
          <path d="M4 62C28 54 54 36 72 14 58 40 32 58 4 62Z" fill="#087FE5" /><line x1="86" y1="8" x2="86" y2="68" stroke="#8a93a3" />
          <text x="98" y="44" fontFamily="Cormorant Garamond,Georgia,serif" fontSize="40" fontWeight="500" fill="url(#sil)" textLength="236" lengthAdjust="spacing">ORVANTIS</text>
          <text x="100" y="64" fontFamily="Inter,system-ui,sans-serif" fontSize="11" fill="#b4b9c4" textLength="232" lengthAdjust="spacing">FINANCIAL GROUP</text>
        </symbol>
      </svg>

      <Header
        MAIN_NAV={MAIN_NAV}
        NAV_CHILD_LABELS={NAV_CHILD_LABELS}
        NAV_NESTED_CHILDREN={NAV_NESTED_CHILDREN}
        activeView={activeView}
        go={go}
        showMobileMenu={showMobileMenu}
        setShowMobileMenu={setShowMobileMenu}
        regionLabel={regionLabel}
        setShowRegionDialog={setShowRegionDialog}
        currentUser={currentUser}
        onSignOut={handleSignOut}
        signingOut={signingOut}
        authActionError={authActionError}
      />
      <LandingViews
        activeView={activeView}
        C={C}
        heroImage={boardroomImage}
        siteImages={SITE_IMAGES}
        DIV={DIV}
        WHO={WHO}
        ART={ART}
        FAQ={FAQ}
        CLIENTS={CLIENTS}
        REGIONS={REGIONS}
        COUNTRIES_BY_REGION={COUNTRIES_BY_REGION}
        LEADERS={LEADERS}
        ICONS={ICONS}
        ICON_ORDER={ICON_ORDER}
        filteredLeaders={filteredLeaders}
        deptFilter={deptFilter}
        setDeptFilter={setDeptFilter}
        search={search}
        setSearch={(value) => setSearch(value.toLowerCase())}
        setProfile={setProfile}
        setShowRegionDialog={setShowRegionDialog}
        enquiryDepartment={enquiryDepartment}
        setEnquiryDepartment={setEnquiryDepartment}
        investorType={investorType}
        setInvestorType={setInvestorType}
        registrationRegion={registrationRegion}
        setRegistrationRegion={setRegistrationRegion}
        registrationCountry={registrationCountry}
        setRegistrationCountry={setRegistrationCountry}
        onAccountCreated={(user) => setCurrentUser({ ...user })}
        formStatus={formStatus}
        submitForm={submitForm}
        poster={poster}
        divCard={divCard}
        artCard={artCard}
        go={go}
      />
      <NewsletterBand submitForm={submitForm} formStatus={formStatus} />
      <SiteFooter go={go} DIV={DIV} setCookieVisible={setCookieVisible} />
      <LandingDialogs
        profile={profile}
        setProfile={setProfile}
        showRegionDialog={showRegionDialog}
        setShowRegionDialog={setShowRegionDialog}
        REGIONS={REGIONS}
        setRegionLabel={setRegionLabel}
        cookieVisible={cookieVisible}
        setCookieVisible={setCookieVisible}
      />
      <ChatAssistant email={C.email} go={go} />
    </>
  );
}
