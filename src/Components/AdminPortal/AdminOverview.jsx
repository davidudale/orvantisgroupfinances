import { useTranslation } from 'react-i18next'
import { useEffect, useMemo, useState } from 'react'
import { collection, collectionGroup, onSnapshot, orderBy, query } from 'firebase/firestore'
import { db } from '../Auth/firebase.js'

function timestampDate(timestamp) {
  return timestamp?.toDate ? timestamp.toDate() : null
}

function formatDate(timestamp) {
  const date = timestampDate(timestamp)
  return date ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date) : '—'
}

function formatAmount(amount, currency) {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(amount || 0))
  } catch {
    return `${currency || ''} ${Number(amount || 0).toLocaleString()}`.trim()
  }
}

function statusBucket(status = '') {
  const normalized = status.toLowerCase()
  if (normalized === 'approved') return 'Approved'
  if (normalized === 'declined' || normalized === 'rejected') return 'Declined'
  if (normalized === 'pending') return 'Pending'
  return 'Other'
}

export default function AdminOverview({ onViewApplications }) {
  const { t } = useTranslation()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let rootRows = []
    let nestedRows = []
    let rootReady = false
    let nestedReady = false
    const publish = () => {
      // Prefer a standalone root record when a legacy nested record was migrated.
      const unique = new Map([...nestedRows, ...rootRows].map((row) => [`${row.applicantUid}/${row.id}`, row]))
      setApplications([...unique.values()].sort((a, b) =>
        (timestampDate(b.createdAt)?.getTime() || 0) - (timestampDate(a.createdAt)?.getTime() || 0)))
      if (rootReady && nestedReady) setLoading(false)
    }

    const stopRoot = onSnapshot(
      query(collection(db, 'loanApplications'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        rootRows = snapshot.docs.map((item) => ({
          ...item.data(), id: item.id, ref: item.ref, applicantUid: item.data().userId || '',
        }))
        rootReady = true
        setError('')
        publish()
      },
      (snapshotError) => {
        rootReady = true
        setError(snapshotError?.code === 'permission-denied'
          ? 'Admin access was denied while loading applications. Confirm this account is active in the admin registry.'
          : 'Could not load application analytics from Firestore.')
        publish()
      },
    )
    const stopNested = onSnapshot(
      query(collectionGroup(db, 'loanApplications'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        nestedRows = snapshot.docs.flatMap((item) => {
          const userDoc = item.ref.parent.parent
          if (userDoc?.parent?.id !== 'users') return []
          return [{ ...item.data(), id: item.id, ref: item.ref, applicantUid: userDoc.id }]
        })
        nestedReady = true
        publish()
      },
      (snapshotError) => {
        nestedReady = true
        setError(snapshotError?.code === 'permission-denied'
          ? 'Admin access was denied while loading older applications.'
          : 'Could not load older application records.')
        publish()
      },
    )
    return () => { stopRoot(); stopNested() }
  }, [])

  const analytics = useMemo(() => {
    const statuses = { Pending: 0, Approved: 0, Declined: 0, Other: 0 }
    const amounts = {}
    applications.forEach((application) => {
      statuses[statusBucket(application.status)] += 1
      const amount = Number(application.amount)
      if (Number.isFinite(amount) && amount > 0 && application.currency) {
        amounts[application.currency] = (amounts[application.currency] || 0) + amount
      }
    })

    const current = new Date()
    const firstMonth = new Date(current.getFullYear(), current.getMonth() - 5, 1)
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + index, 1)
      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: new Intl.DateTimeFormat(undefined, { month: 'short' }).format(date),
        count: 0,
      }
    })
    const byMonth = new Map(months.map((month) => [month.key, month]))
    applications.forEach((application) => {
      const date = timestampDate(application.createdAt)
      const month = date && byMonth.get(`${date.getFullYear()}-${date.getMonth()}`)
      if (month) month.count += 1
    })
    return { statuses, amounts, months }
  }, [applications])

  const maxMonth = Math.max(1, ...analytics.months.map((month) => month.count))
  const maxStatus = Math.max(1, ...Object.values(analytics.statuses))
  const recent = applications.slice(0, 6)

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard-heading">
        <div>
          <span className="client-page-kicker">Administration</span>
          <h1 id="admin-title">{t("Overview")}</h1>
          <p className="client-page-intro">A live summary of loan requests and review activity.</p>
        </div>
        <button type="button" className="admin-refresh-button" onClick={onViewApplications}>Review applications</button>
      </div>

      {error && <p className="login-message login-error" role="alert">{error}</p>}

      <div className="admin-dashboard-metrics">
        <article className="admin-dashboard-card"><span>Total applications</span><strong>{loading ? '—' : applications.length}</strong><small>All current and legacy requests</small></article>
        <article className="admin-dashboard-card pending"><span>Pending review</span><strong>{loading ? '—' : analytics.statuses.Pending}</strong><small>Awaiting an admin decision</small></article>
        <article className="admin-dashboard-card approved"><span>Approved</span><strong>{loading ? '—' : analytics.statuses.Approved}</strong><small>Approved requests</small></article>
        <article className="admin-dashboard-card declined"><span>Declined</span><strong>{loading ? '—' : analytics.statuses.Declined}</strong><small>Declined requests</small></article>
      </div>

      <div className="admin-dashboard-panels">
        <section className="admin-dashboard-panel">
          <div className="admin-dashboard-panel-heading"><div><h2>Submission activity</h2><p>Applications received in the last six months</p></div></div>
          {loading ? <p className="admin-dashboard-empty">Loading analytics…</p> : (
            <div className="admin-dashboard-chart" role="img" aria-label={`Monthly submissions: ${analytics.months.map((month) => `${month.label}: ${month.count}`).join(', ')}`}>
              {analytics.months.map((month) => (
                <div className="admin-dashboard-month" key={month.key}>
                  <strong>{month.count}</strong>
                  <div className="admin-dashboard-bar-track"><span style={{ height: `${month.count ? Math.max(8, month.count / maxMonth * 100) : 0}%` }} /></div>
                  <small>{month.label}</small>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="admin-dashboard-panel">
          <div className="admin-dashboard-panel-heading"><div><h2>Review status</h2><p>Current distribution of applications</p></div></div>
          {loading ? <p className="admin-dashboard-empty">Loading status counts…</p> : (
            <div className="admin-dashboard-statuses">
              {Object.entries(analytics.statuses).map(([status, count]) => (
                <div className="admin-dashboard-status" key={status}>
                  <div><span>{status === 'Other' ? 'Other statuses' : status}</span><strong>{count}</strong></div>
                  <div className="admin-dashboard-status-track"><span className={`status-${status.toLowerCase()}`} style={{ width: `${count ? Math.max(4, count / maxStatus * 100) : 0}%` }} /></div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="admin-dashboard-bottom">
        <section className="admin-dashboard-panel admin-recent-panel">
          <div className="admin-dashboard-panel-heading"><div><h2>Recent applications</h2><p>The latest client requests</p></div><button type="button" className="admin-dashboard-text-button" onClick={onViewApplications}>View all</button></div>
          {loading ? <p className="admin-dashboard-empty">Loading applications…</p> : recent.length === 0 ? <p className="admin-dashboard-empty">No loan applications have been submitted yet.</p> : (
            <div className="admin-dashboard-recent-list">
              {recent.map((application) => (
                <div className="admin-dashboard-recent-row" key={`${application.applicantUid}-${application.id}`}>
                  <div className="admin-dashboard-applicant"><span>{(application.applicantName || 'C').trim().charAt(0).toUpperCase()}</span><div><strong>{application.applicantName || 'Applicant'}</strong><small>{application.loanType || 'Loan request'} · {formatDate(application.createdAt)}</small></div></div>
                  <strong className="admin-dashboard-amount">{formatAmount(application.amount, application.currency)}</strong>
                  <span className={`admin-loan-status ${statusBucket(application.status).toLowerCase()}`}>{application.status || 'Pending'}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="admin-dashboard-panel admin-dashboard-funding">
          <div className="admin-dashboard-panel-heading"><div><h2>Requested funding</h2><p>Total requested, grouped by currency</p></div></div>
          {loading ? <p className="admin-dashboard-empty">Calculating totals…</p> : Object.keys(analytics.amounts).length === 0 ? <p className="admin-dashboard-empty">Requested amounts will appear here.</p> : (
            <ul>{Object.entries(analytics.amounts).sort(([a], [b]) => a.localeCompare(b)).map(([currency, amount]) => <li key={currency}><span>{currency}</span><strong>{formatAmount(amount, currency)}</strong></li>)}</ul>
          )}
          <small className="admin-dashboard-footnote">Amounts in different currencies are shown separately.</small>
        </section>
      </div>
    </div>
  )
}
