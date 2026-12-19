import { useTranslation } from 'react-i18next'
import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { db } from '../Auth/firebase.js';

function toDate(timestamp) {
  return timestamp?.toDate ? timestamp.toDate() : null;
}

function formatCurrency(amount, currency) {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${currency} ${Math.round(amount).toLocaleString()}`;
  }
}

function formatDate(timestamp) {
  const date = toDate(timestamp);
  return date ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date) : '—';
}

function getStatusBucket(status = '') {
  const normalized = status.toLowerCase();
  if (normalized === 'pending') return 'Pending';
  if (normalized === 'approved') return 'Approved';
  if (normalized === 'declined' || normalized === 'rejected') return 'Declined';
  return 'Other';
}

export default function ClientOverview({ user }) {
  const { t } = useTranslation()
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const userApplications = useMemo(
    () => collection(db, 'loanApplications'),
    [],
  );
  const legacyUserApplications = useMemo(
    () => collection(db, 'users', user.uid, 'loanApplications'),
    [user.uid],
  );

  useEffect(() => {
    setLoading(true);
    let rootApplications = [];
    let legacyApplications = [];
    let rootLoaded = false;
    let legacyLoaded = false;
    const publishApplications = () => {
      const migratedIds = new Set(rootApplications
        .filter((application) => application.legacyMigration && application.userId === user.uid)
        .map((application) => application.id));
      const visibleLegacy = legacyApplications.filter((application) => !migratedIds.has(application.id));
      setApplications([...rootApplications, ...visibleLegacy]
        .sort((left, right) => (toDate(right.createdAt)?.getTime() || 0) - (toDate(left.createdAt)?.getTime() || 0)));
      if (rootLoaded && legacyLoaded) setLoading(false);
    };
    const unsubscribeRoot = onSnapshot(
      query(userApplications, where('userId', '==', user.uid)),
      (snapshot) => {
        rootApplications = snapshot.docs.map((application) => ({ id: application.id, ...application.data() }));
        setError('');
        rootLoaded = true;
        publishApplications();
      },
      (snapshotError) => {
        setError(snapshotError?.code === 'permission-denied' ? 'You do not have permission to read your loan applications.' : 'Could not load your loan applications.');
        rootLoaded = true;
        publishApplications();
      },
    );
    const unsubscribeLegacy = onSnapshot(
      query(legacyUserApplications, orderBy('createdAt', 'desc')),
      (snapshot) => {
        legacyApplications = snapshot.docs.map((application) => ({ id: application.id, ...application.data() }));
        legacyLoaded = true;
        publishApplications();
      },
      () => {
        legacyLoaded = true;
        publishApplications();
      },
    );
    return () => {
      unsubscribeRoot();
      unsubscribeLegacy();
    };
  }, [legacyUserApplications, user.uid, userApplications]);

  const metrics = useMemo(() => {
    const statuses = { Pending: 0, Approved: 0, Declined: 0, Other: 0 };
    const amounts = {};
    for (const application of applications) {
      statuses[getStatusBucket(application.status)] += 1;
      const amount = Number(application.amount);
      const currency = application.currency;
      if (Number.isFinite(amount) && amount > 0 && currency) {
        amounts[currency] = (amounts[currency] || 0) + amount;
      }
    }
    return { statuses, amounts };
  }, [applications]);

  const monthlyActivity = useMemo(() => {
    const currentMonth = new Date();
    const firstMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 5, 1);
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + index, 1);
      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: new Intl.DateTimeFormat(undefined, { month: 'short' }).format(date),
        count: 0,
      };
    });
    const monthLookup = new Map(months.map((month) => [month.key, month]));
    applications.forEach((application) => {
      const date = toDate(application.createdAt);
      if (!date) return;
      const month = monthLookup.get(`${date.getFullYear()}-${date.getMonth()}`);
      if (month) month.count += 1;
    });
    return months;
  }, [applications]);

  const recentApplications = applications.slice(0, 5);
  const maxMonthlyCount = Math.max(1, ...monthlyActivity.map((month) => month.count));
  const maxStatusCount = Math.max(1, ...Object.values(metrics.statuses));
  const metricValue = (value) => loading ? '—' : value;

  return (
    <div className="client-dashboard">
      <div className="client-dashboard-heading">
        <div>
          <span className="client-page-kicker">{t("Client Portal")}</span>
          <h1>{t("Overview")}</h1>
          <p>{t("Welcome back")}{user.displayName ? `, ${user.displayName}` : ''}. Here’s your account activity.</p>
        </div>
        <span className={`dashboard-email-status${user.emailVerified ? ' verified' : ''}`}>
          {user.emailVerified ? 'Email verified' : 'Verify your email'}
        </span>
      </div>

      {error && <p className="login-message login-error" role="alert">{error}</p>}

      <div className="dashboard-metrics">
        <article className="dashboard-metric-card">
          <span className="dashboard-card-label">{t("Loan applications")}</span>
          <strong>{metricValue(applications.length)}</strong>
          <span className="dashboard-card-foot">All submitted requests</span>
        </article>
        <article className="dashboard-metric-card pending-card">
          <span className="dashboard-card-label">Pending review</span>
          <strong>{metricValue(metrics.statuses.Pending)}</strong>
          <span className="dashboard-card-foot">Awaiting a decision</span>
        </article>
        <article className="dashboard-metric-card approved-card">
          <span className="dashboard-card-label">Approved</span>
          <strong>{metricValue(metrics.statuses.Approved)}</strong>
          <span className="dashboard-card-foot">Approved applications</span>
        </article>
        <article className="dashboard-metric-card declined-card">
          <span className="dashboard-card-label">Declined</span>
          <strong>{metricValue(metrics.statuses.Declined)}</strong>
          <span className="dashboard-card-foot">Declined or rejected</span>
        </article>
      </div>

      <div className="dashboard-analytics-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div><h2>Application activity</h2><p>Applications submitted over the last six months</p></div>
          </div>
          {loading ? <p className="dashboard-empty">Loading application activity…</p> : (
            <div className="dashboard-month-chart" role="img" aria-label={`Monthly application counts: ${monthlyActivity.map((month) => `${month.label} ${month.count}`).join(', ')}`}>
              {monthlyActivity.map((month) => (
                <div className="dashboard-month-column" key={month.key}>
                  <span className="dashboard-month-count">{month.count}</span>
                  <div className="dashboard-bar-track"><span style={{ height: `${month.count ? Math.max(8, (month.count / maxMonthlyCount) * 100) : 0}%` }} /></div>
                  <span className="dashboard-month-label">{month.label}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div><h2>Application status</h2><p>Current review breakdown</p></div>
          </div>
          {loading ? <p className="dashboard-empty">Loading status breakdown…</p> : (
            <div className="dashboard-status-chart">
              {Object.entries(metrics.statuses).map(([status, count]) => (
                <div className="dashboard-status-row" key={status}>
                  <div className="dashboard-status-label"><span>{status === 'Other' ? 'Other statuses' : status}</span><strong>{count}</strong></div>
                  <div className="dashboard-status-track"><span className={`status-bar status-${status.toLowerCase()}`} style={{ width: `${count ? Math.max(4, (count / maxStatusCount) * 100) : 0}%` }} /></div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="dashboard-bottom-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading"><div><h2>Recent applications</h2><p>Your latest loan requests</p></div></div>
          {loading ? <p className="dashboard-empty">Loading recent applications…</p> : recentApplications.length === 0 ? (
            <p className="dashboard-empty">You have no loan applications yet.</p>
          ) : (
            <div className="dashboard-recent-list">
              {recentApplications.map((application) => (
                <div className="dashboard-recent-row" key={application.id}>
                  <div><strong>{application.loanType}</strong><span>{formatDate(application.createdAt)}</span></div>
                  <div className="dashboard-recent-amount">{formatCurrency(Number(application.amount), application.currency)}</div>
                  <span className={`loan-status ${getStatusBucket(application.status).toLowerCase()}`}>{application.status || 'Pending'}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-panel dashboard-amount-panel">
          <div className="dashboard-panel-heading"><div><h2>Requested amounts</h2><p>Grouped by currency</p></div></div>
          {loading ? <p className="dashboard-empty">Loading requested amounts…</p> : Object.keys(metrics.amounts).length === 0 ? (
            <p className="dashboard-empty">Amounts will appear after you submit an application.</p>
          ) : (
            <ul className="dashboard-currency-list">
              {Object.entries(metrics.amounts).sort(([currencyA], [currencyB]) => currencyA.localeCompare(currencyB)).map(([currency, amount]) => (
                <li key={currency}><span>{currency}</span><strong>{formatCurrency(amount, currency)}</strong></li>
              ))}
            </ul>
          )}
          <p className="dashboard-amount-note">Different currencies are shown separately and are not combined.</p>
        </section>
      </div>
    </div>
  );
}
