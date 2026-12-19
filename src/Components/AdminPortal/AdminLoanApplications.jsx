import { useTranslation } from 'react-i18next'
import { useCallback, useEffect, useRef, useState } from 'react'
import { collection, collectionGroup, getDocs, limit, orderBy, query, serverTimestamp, startAfter, updateDoc } from 'firebase/firestore'
import { db } from '../Auth/firebase.js'

const PAGE_SIZE = 50

function formatAmount(amount, currency) {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount)
  } catch {
    return `${currency || ''} ${Number(amount || 0).toLocaleString()}`.trim()
  }
}

function formatDate(timestamp) {
  if (!timestamp?.toDate) return '—'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(timestamp.toDate())
}

export default function AdminLoanApplications() {
  const { t } = useTranslation()
  const [applications, setApplications] = useState([])
  const cursors = useRef({ root: null, nested: null })
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const fetchPage = useCallback(async (append = false) => {
    setLoading(true)
    setError('')
    try {
      const rootConstraints = [orderBy('createdAt', 'desc')]
      const nestedConstraints = [orderBy('createdAt', 'desc')]
      if (append && cursors.current.root) rootConstraints.push(startAfter(cursors.current.root))
      if (append && cursors.current.nested) nestedConstraints.push(startAfter(cursors.current.nested))

      const [rootResult, nestedResult] = await Promise.allSettled([
        getDocs(query(collection(db, 'loanApplications'), ...rootConstraints, limit(PAGE_SIZE))),
        getDocs(query(collectionGroup(db, 'loanApplications'), ...nestedConstraints, limit(PAGE_SIZE))),
      ])
      if (rootResult.status === 'rejected' && nestedResult.status === 'rejected') {
        throw rootResult.reason
      }
      const rootSnapshot = rootResult.status === 'fulfilled' ? rootResult.value : null
      const nestedSnapshot = nestedResult.status === 'fulfilled' ? nestedResult.value : null
      const rootRows = (rootSnapshot?.docs || []).map((applicationDoc) => ({
        ...applicationDoc.data(),
        id: applicationDoc.id,
        ref: applicationDoc.ref,
        applicantUid: applicationDoc.data().userId || '',
      }))
      const nestedRows = (nestedSnapshot?.docs || []).flatMap((applicationDoc) => {
        const userDocument = applicationDoc.ref.parent.parent
        if (userDocument?.parent?.id !== 'users') return []
        return [{
          ...applicationDoc.data(),
          id: applicationDoc.id,
          ref: applicationDoc.ref,
          applicantUid: userDocument.id,
        }]
      })
      // A legacy record copied to the root collection keeps its document ID.
      // Prefer that root copy so the admin table doesn't show both versions.
      const uniqueRows = new Map([...nestedRows, ...rootRows].map((application) => [`${application.applicantUid}/${application.id}`, application]))
      const rows = [...uniqueRows.values()].sort((left, right) =>
        (right.createdAt?.toMillis?.() || 0) - (left.createdAt?.toMillis?.() || 0))
      setApplications((current) => {
        if (!append) return rows
        const combined = new Map([...current, ...rows].map((application) => [`${application.applicantUid}/${application.id}`, application]))
        return [...combined.values()].sort((left, right) =>
          (right.createdAt?.toMillis?.() || 0) - (left.createdAt?.toMillis?.() || 0))
      })
      cursors.current = {
        root: rootSnapshot?.docs.at(-1) || cursors.current.root,
        nested: nestedSnapshot?.docs.at(-1) || cursors.current.nested,
      }
      setHasMore(rootSnapshot?.docs.length === PAGE_SIZE || nestedSnapshot?.docs.length === PAGE_SIZE)
      const queryError = rootResult.status === 'rejected' ? rootResult.reason : nestedResult.status === 'rejected' ? nestedResult.reason : null
      if (queryError) {
        setError(`Some loan records could not be loaded (${queryError.code || 'query error'}). ${queryError.message || 'Check the Firestore query permissions or index.'}`)
      }
    } catch (fetchError) {
      setError(fetchError?.code === 'permission-denied'
        ? 'You do not have permission to view loan applications. Confirm this account is active in the admin registry and the latest Firestore rules are deployed.'
        : 'Could not load loan applications. Refresh and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchPage(false) }, [fetchPage])

  const changeStatus = async (application, status) => {
    setUpdatingId(application.id)
    setError('')
    setNotice('')
    try {
      await updateDoc(application.ref, { status, updatedAt: serverTimestamp() })
      setApplications((current) => current.map((item) => item.id === application.id ? { ...item, status } : item))
      setNotice(`${application.applicantName || 'Application'} marked ${status.toLowerCase()}.`)
    } catch (updateError) {
      setError(updateError?.code === 'permission-denied'
        ? 'This application could not be updated. Confirm administrator access is active and Firestore rules are deployed.'
        : 'Could not update this application. Please try again.')
    } finally {
      setUpdatingId('')
    }
  }

  return (
    <div className="admin-loan-applications">
      <div className="admin-page-heading">
        <div>
          <span className="client-page-kicker">Administration</span>
          <h1 id="admin-title">{t("Loan applications")}</h1>
          <p className="client-page-intro">Review client requests and record approval decisions.</p>
        </div>
        <button className="admin-refresh-button" type="button" onClick={() => fetchPage(false)} disabled={loading}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>
      {error && <p className="login-message login-error" role="alert">{error}</p>}
      {notice && <p className="login-message login-notice" role="status">{notice}</p>}
      <div className="admin-table-wrap">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th scope="col">Applicant</th>
              <th scope="col">Client UID</th>
              <th scope="col">Contact</th>
              <th scope="col">Address</th>
              <th scope="col">Loan type</th>
              <th scope="col">Amount</th>
              <th scope="col">Term</th>
              <th scope="col">Purpose</th>
              <th scope="col">Submitted</th>
              <th scope="col">Status</th>
              <th scope="col">Decision</th>
            </tr>
          </thead>
          <tbody>
            {loading && applications.length === 0 ? (
              <tr><td colSpan="11" className="admin-table-empty">Loading loan applications…</td></tr>
            ) : applications.length === 0 ? (
              <tr><td colSpan="11" className="admin-table-empty">No loan applications have been submitted.</td></tr>
            ) : applications.map((application) => (
              <tr key={`${application.applicantUid}-${application.id}`}>
                <td data-label="Applicant">{application.applicantName || '—'}</td>
                <td data-label="Client UID" className="admin-client-uid">{application.applicantUid}</td>
                <td data-label="Contact"><div className="admin-contact-cell"><span>{application.email || '—'}</span><small>{application.phone || '—'}</small></div></td>
                <td data-label="Address">{application.address || '—'}</td>
                <td data-label="Loan type">{application.loanType || '—'}</td>
                <td data-label="Amount">{formatAmount(application.amount, application.currency)}</td>
                <td data-label="Term">{application.termMonths ? `${application.termMonths} months` : '—'}</td>
                <td data-label="Purpose" className="admin-purpose-cell">{application.purpose || '—'}</td>
                <td data-label="Submitted">{formatDate(application.createdAt)}</td>
                <td data-label="Status"><span className={`admin-loan-status ${String(application.status).toLowerCase()}`}>{application.status || 'Pending'}</span></td>
                <td data-label="Decision" className="admin-decision-cell">
                  {application.status === 'Pending' ? (
                    <>
                      <button className="admin-decision-button approve" type="button" onClick={() => changeStatus(application, 'Approved')} disabled={Boolean(updatingId)}>
                        {updatingId === application.id ? 'Saving…' : 'Approve'}
                      </button>
                      <button className="admin-decision-button decline" type="button" onClick={() => changeStatus(application, 'Declined')} disabled={Boolean(updatingId)}>
                        {t("Decline")}
                      </button>
                    </>
                  ) : <span className="admin-final-note">Decision recorded</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="admin-table-footer">
        <span>Showing {applications.length} application{applications.length === 1 ? '' : 's'}{hasMore ? ' from the latest records' : ''}</span>
        {hasMore && <button className="admin-refresh-button" type="button" onClick={() => fetchPage(true)} disabled={loading}>{loading ? 'Loading…' : 'Load more'}</button>}
      </div>
    </div>
  )
}
