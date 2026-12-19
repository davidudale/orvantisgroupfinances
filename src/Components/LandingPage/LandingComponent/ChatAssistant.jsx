import Copy from '../../../i18n/Copy.jsx'
import { useEffect, useRef, useState } from 'react';

const SUGGESTIONS = ['Our businesses', 'Loans', 'Contact us', 'Register', 'Careers', 'Locations'];

const ANSWERS = [
  { keys: ['business', 'division', 'services', 'what do you do'], text: 'Orvantis has six businesses: Asset Management, Private Equity, Wealth Management, Financial Advisory, Capital Partners, and Loan Services.', links: [{ label: 'Explore What We Do', view: 'what-we-do' }] },
  { keys: ['asset management', 'portfolio', 'investment management'], text: 'Asset Management offers investment management and portfolio strategies for institutions, intermediaries and private clients. Capital is at risk.', links: [{ label: 'Asset Management', view: 'asset-management' }] },
  { keys: ['private equity', 'growth capital'], text: 'Private Equity focuses on long-term private-market investments and strategic business opportunities.', links: [{ label: 'Private Equity', view: 'private-equity' }] },
  { keys: ['wealth', 'financial planning', 'private client'], text: 'Wealth Management provides private client financial planning, portfolio guidance and wealth preservation.', links: [{ label: 'Wealth Management', view: 'wealth-management' }] },
  { keys: ['advisory', 'corporate finance', 'advice'], text: 'Financial Advisory offers corporate financial advice and strategic financial solutions to businesses and institutions.', links: [{ label: 'Financial Advisory', view: 'financial-advisory' }] },
  { keys: ['capital partner', 'co-invest', 'partnership'], text: 'Capital Partners focuses on strategic capital investments and financing opportunities alongside trusted partners.', links: [{ label: 'Capital Partners', view: 'capital-partners' }, { label: 'Enquiries', view: 'enquiries' }] },
  { keys: ['loan', 'borrow', 'lending', 'credit', 'mortgage', 'working capital'], text: 'Loan Services provides responsibly structured financing. All lending is subject to credit assessment, approval and applicable law. Terms, rates and eligibility are confirmed in writing.', links: [{ label: 'Loan Services', view: 'loans' }, { label: 'Make an enquiry', view: 'enquiries' }] },
  { keys: ['rate', 'fee', 'pricing', 'cost'], text: 'We do not publish rates or fees here. Terms, rates and eligibility are confirmed in writing after the team reviews your request.', links: [{ label: 'Enquire about Loan Services', view: 'enquiries' }] },
  { keys: ['location', 'address', 'branch', 'europe', 'asia', 'middle east', 'canada', 'united states', 'region'], text: 'Orvantis Financial Group is a diversified financial holding company, with branches and partners across Europe, Asia, the Middle East, Canada and the United States.', links: [{ label: 'Global Locations', view: 'locations' }] },
  { keys: ['contact', 'email', 'phone', 'speak to', 'support'], text: 'You can email the team or use the Enquiries form. We aim to respond as promptly as possible.', links: [{ label: 'Enquiries', view: 'enquiries' }] },
  { keys: ['career', 'job', 'vacancy', 'cv', 'resume', 'employment'], text: 'Current career opportunities are listed on the Careers page. Select a role to contact our team about applying.', links: [{ label: 'Careers', view: 'careers' }] },
  { keys: ['register', 'sign up', 'account', 'login', 'portal'], text: 'You can register your interest or request an account. The secure client portal is not live yet.', links: [{ label: 'Register', view: 'register' }, { label: 'Client portal', view: 'login' }] },
  { keys: ['leader', 'ceo', 'cfo', 'director', 'founder', 'executive'], text: 'You can read about the team on the Leadership page.', links: [{ label: 'Leadership', view: 'leadership' }] },
  { keys: ['who do you serve', 'institution', 'intermediary', 'entrepreneur', 'client type', 'pension', 'bank'], text: 'We serve institutional investors, financial intermediaries, businesses and entrepreneurs, and private clients.', links: [{ label: 'Who We Serve', view: 'who-we-serve' }] },
  { keys: ['faq', 'question', 'help'], text: 'I can help with common questions about our businesses, lending, locations, accounts and careers.', links: [{ label: 'Browse FAQs', view: 'faq' }] },
];

function getReply(query, email) {
  const text = query.toLowerCase();
  if (/\b(hi|hello|hey|good morning|good afternoon)\b/.test(text)) {
    return { text: 'Hello! I’m the Orvantis virtual assistant. Ask me about our businesses, loans, locations, accounts or how to contact us.', links: [] };
  }
  if (text.includes('thank')) return { text: 'You’re welcome! Is there anything else I can help with?', links: [] };
  if (text.includes('email') || text.includes('contact')) {
    return { text: `You can email ${email} or use the Enquiries form. We aim to respond as promptly as possible.`, links: [{ label: 'Enquiries', view: 'enquiries' }] };
  }

  const match = ANSWERS
    .map((item) => ({ item, score: item.keys.reduce((score, key) => score + (text.includes(key) ? key.split(' ').length : 0), 0) }))
    .sort((a, b) => b.score - a.score)[0];

  if (match?.score) {
    const answer = { ...match.item };
    return answer;
  }
  return { text: `I’m not sure I have the answer. You can email ${email} or send the team an enquiry.`, links: [{ label: 'Enquiries', view: 'enquiries' }] };
}

export default function ChatAssistant({ email, go }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const inputRef = useRef(null);
  const logRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    inputRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages]);

  const send = (value = input) => {
    const query = value.trim();
    if (!query) return;
    setMessages((items) => [...items, { sender: 'me', text: query }, { sender: 'bot', ...getReply(query, email) }]);
    setInput('');
  };

  return (
    <>
      {!open && <button className="chat-fab" type="button" aria-label="Open chat assistant" aria-expanded="false" onClick={() => setOpen(true)}><span aria-hidden="true">▤</span> Chat</button>}
      {open && (
        <section className="chat-panel" role="dialog" aria-label="Orvantis assistant">
          <header className="chat-header">
            <div><strong><Copy>{"Orvantis Assistant"}</Copy></strong><small><Copy>{"Automated assistant, not a live agent"}</Copy></small></div>
            <button type="button" aria-label="Close chat" onClick={() => setOpen(false)}>×</button>
          </header>
          <div className="chat-log" role="log" aria-live="polite" ref={logRef}>
            {messages.length === 0 && <p className="chat-message bot"><Copy>{"Hello! I can answer common questions about our businesses, loans, locations, accounts and careers. What would you like to know?"}</Copy></p>}
            {messages.map((message, index) => (
              <div className={`chat-message ${message.sender}`} key={`${message.sender}-${index}`}>
                <p>{message.text}</p>
                {message.links?.length > 0 && <div className="chat-links">{message.links.map((link) => <button type="button" key={link.view} onClick={() => { setOpen(false); go(link.view); }}>{link.label}</button>)}</div>}
              </div>
            ))}
          </div>
          {messages.length === 0 && <div className="chat-suggestions">{SUGGESTIONS.map((suggestion) => <button type="button" key={suggestion} onClick={() => send(suggestion)}>{suggestion}</button>)}</div>}
          <form className="chat-form" onSubmit={(event) => { event.preventDefault(); send(); }}>
            <input ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} aria-label="Type your question" placeholder="Type your question" maxLength={200} />
            <button className="btn" type="submit">Send</button>
          </form>
        </section>
      )}
    </>
  );
}
