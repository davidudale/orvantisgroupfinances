import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { deleteObject, getBlob, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from '../Auth/firebase.js';

const EMPTY_DRAFT = {
  applicantName: '',
  address: '',
  phone: '',
  email: '',
  loanType: '',
  amount: '',
  currency: 'USD',
  purpose: '',
  termMonths: '',
};

const LOAN_TYPES = ['Business Loan', 'Working Capital', 'Project Finance', 'Personal Loan', 'Other'];
const CURRENCIES = ['USD', 'NGN', 'GBP', 'EUR'];
const MAX_ID_SIZE = 5 * 1024 * 1024;
const ALLOWED_ID_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

function formatDate(timestamp) {
  if (!timestamp?.toDate) return 'Just now';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(timestamp.toDate());
}

function formatAmount(amount, currency) {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return `${currency} ${Number(amount).toLocaleString()}`;
  }
}

function firestoreMessage(error) {
  if (error?.code === 'permission-denied') {
    return 'Your loan data could not be accessed. Confirm Cloud Firestore and Cloud Storage are enabled and their user-owned rules have been deployed.';
  }
  if (error?.code === 'storage/unauthorized') return 'The ID file could not be accessed. Confirm that the user-owned Cloud Storage rules have been deployed.';
  if (error?.code === 'storage/object-not-found') return 'The ID file could not be found. Edit the application and upload it again.';
  if (error?.code === 'unavailable') return 'The loan service is temporarily unavailable. Check your connection and try again.';
  return 'We could not complete that loan request. Please try again.';
}

export default function LoanApplications({ user }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [identityFile, setIdentityFile] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const applicationsRef = useMemo(
    () => collection(db, 'users', user.uid, 'loanApplications'),
    [user.uid],
  );

  useEffect(() => {
    setLoading(true);
    return onSnapshot(
      query(applicationsRef, orderBy('createdAt', 'desc')),
      (snapshot) => {
        setApplications(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
        setActionError('');
        setLoading(false);
      },
      (error) => {
        setActionError(firestoreMessage(error));
        setLoading(false);
      },
    );
  }, [applicationsRef]);

  const updateDraft = (event) => {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: '' }));
    setActionError('');
    setNotice('');
  };

  const openCreateForm = () => {
    setEditingId(null);
    setDraft({ ...EMPTY_DRAFT, email: user.email || '' });
    setIdentityFile(null);
    setFieldErrors({});
    setActionError('');
    setFormOpen(true);
  };

  const openEditForm = (application) => {
    setEditingId(application.id);
    setDraft({
      applicantName: application.applicantName || user.displayName || '',
      address: application.address || '',
      phone: application.phone || '',
      email: application.email || user.email || '',
      loanType: application.loanType || '',
      amount: String(application.amount ?? ''),
      currency: application.currency || 'USD',
      purpose: application.purpose || '',
      termMonths: String(application.termMonths ?? ''),
    });
    setIdentityFile(null);
    setFieldErrors({});
    setActionError('');
    setNotice('');
    setFormOpen(true);
  };

  const validateDraft = () => {
    const nextErrors = {};
    const amount = Number(draft.amount);
    const termMonths = Number(draft.termMonths);
    const phoneDigits = draft.phone.replace(/\D/g, '').length;
    if (draft.applicantName.trim().length < 2 || draft.applicantName.trim().length > 100) nextErrors.applicantName = 'Enter your full name.';
    if (draft.address.trim().length < 5 || draft.address.trim().length > 300) nextErrors.address = 'Enter a valid address (5–300 characters).';
    if (!/^\+?[0-9 ()-]{7,22}$/.test(draft.phone.trim()) || phoneDigits < 7) nextErrors.phone = 'Enter a valid phone number with at least 7 digits.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (!LOAN_TYPES.includes(draft.loanType)) nextErrors.loanType = 'Choose a loan type.';
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000000000) nextErrors.amount = 'Enter an amount greater than zero.';
    if (!CURRENCIES.includes(draft.currency)) nextErrors.currency = 'Choose a supported currency.';
    if (draft.purpose.trim().length < 10) nextErrors.purpose = 'Describe the loan purpose in at least 10 characters.';
    if (!Number.isInteger(termMonths) || termMonths < 1 || termMonths > 360) nextErrors.termMonths = 'Enter a term from 1 to 360 months.';
    const existingApplication = applications.find((application) => application.id === editingId);
    if ((!editingId || !existingApplication?.idDocumentPath) && !identityFile) nextErrors.identityFile = 'Upload a valid photo ID or PDF.';
    if (identityFile && !ALLOWED_ID_TYPES.includes(identityFile.type)) nextErrors.identityFile = 'Upload a JPG, PNG, WebP image, or PDF.';
    if (identityFile && identityFile.size > MAX_ID_SIZE) nextErrors.identityFile = 'The ID file must be 5 MB or smaller.';
    if (identityFile && identityFile.name.length > 150) nextErrors.identityFile = 'The ID file name must be 150 characters or fewer.';
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const saveApplication = async (event) => {
    event.preventDefault();
    setNotice('');
    setActionError('');
    if (!validateDraft()) return;

    setSaving(true);
    const details = {
      applicantName: draft.applicantName.trim(),
      address: draft.address.trim(),
      phone: draft.phone.trim(),
      email: draft.email.trim(),
      loanType: draft.loanType,
      amount: Number(draft.amount),
      currency: draft.currency,
      purpose: draft.purpose.trim(),
      termMonths: Number(draft.termMonths),
    };

    let uploadedPath = '';
    let recordSaved = false;
    const applicationRef = editingId ? doc(applicationsRef, editingId) : doc(applicationsRef);
    try {
      if (identityFile) {
        const safeFileName = identityFile.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-100) || 'identity-document';
        uploadedPath = `users/${user.uid}/loanApplications/${applicationRef.id}/identity/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeFileName}`;
        await uploadBytes(ref(storage, uploadedPath), identityFile, { contentType: identityFile.type });
      }

      if (editingId) {
        const existing = applications.find((application) => application.id === editingId);
        if (!existing || existing.status !== 'Pending') {
          throw new Error('Only pending applications can be edited.');
        }
        await updateDoc(applicationRef, {
          ...details,
          idDocumentPath: uploadedPath || existing.idDocumentPath,
          idDocumentName: identityFile?.name || existing.idDocumentName,
          updatedAt: serverTimestamp(),
        });
        recordSaved = true;
        if (uploadedPath && existing.idDocumentPath) {
          try { await deleteObject(ref(storage, existing.idDocumentPath)); } catch { /* Keep the saved replacement if an old file is already missing. */ }
        }
        setNotice('Loan application updated.');
      } else {
        if (!uploadedPath) throw new Error('Upload a valid ID file before submitting.');
        await setDoc(applicationRef, {
          ...details,
          idDocumentPath: uploadedPath,
          idDocumentName: identityFile.name,
          status: 'Pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        recordSaved = true;
        setNotice('Loan application submitted.');
      }
      setFormOpen(false);
      setEditingId(null);
      setDraft(EMPTY_DRAFT);
      setIdentityFile(null);
      setFieldErrors({});
    } catch (error) {
      if (uploadedPath && !recordSaved) {
        try { await deleteObject(ref(storage, uploadedPath)); } catch { /* Best-effort cleanup for a failed save. */ }
      }
      setActionError(error.message === 'Only pending applications can be edited.' ? error.message : firestoreMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const removeApplication = async (application) => {
    if (application.status !== 'Pending') return;
    setActionError('');
    setNotice('');
    setDeletingId(application.id);
    try {
      await deleteDoc(doc(applicationsRef, application.id));
      setNotice('Loan application deleted.');
      setConfirmDeleteId(null);
      if (application.idDocumentPath) {
        try {
          await deleteObject(ref(storage, application.idDocumentPath));
        } catch {
          setNotice('The application was deleted, but its ID file could not be removed. Please contact support.');
        }
      }
    } catch (error) {
      setActionError(firestoreMessage(error));
    } finally {
      setDeletingId(null);
    }
  };

  const downloadIdentity = async (application) => {
    setActionError('');
    setDownloadingId(application.id);
    try {
      const blob = await getBlob(ref(storage, application.idDocumentPath));
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = application.idDocumentName || 'identity-document';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 60_000);
    } catch (error) {
      setActionError(firestoreMessage(error));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="loan-applications">
      <div className="loan-page-heading">
        <div>
          <span className="client-page-kicker">Financing</span>
          <h1>Loan Applications</h1>
          <p className="client-page-intro">Review and manage your loan requests.</p>
        </div>
        {!formOpen && <button className="btn loan-add-button" type="button" onClick={openCreateForm}>New application</button>}
      </div>

      {actionError && <p className="login-message login-error" role="alert">{actionError}</p>}
      {notice && <p className="login-message login-notice" role="status">{notice}</p>}

      {formOpen && (
        <form className="loan-application-form" onSubmit={saveApplication} noValidate>
          <div className="loan-form-heading">
            <h2>{editingId ? 'Edit application' : 'New loan application'}</h2>
            <button className="loan-cancel-button" type="button" onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
          <fieldset className="loan-form-section">
            <legend>Personal information</legend>
            <div className="loan-form-grid">
              <div className="f">
                <label htmlFor="loan-applicant-name">Full name</label>
                <input id="loan-applicant-name" name="applicantName" type="text" autoComplete="name" maxLength="100" value={draft.applicantName} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.applicantName)} />
                {fieldErrors.applicantName && <span className="field-error">{fieldErrors.applicantName}</span>}
              </div>
              <div className="f">
                <label htmlFor="loan-applicant-email">Email address</label>
                <input id="loan-applicant-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength="254" value={draft.email} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.email)} />
                {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
              </div>
              <div className="f">
                <label htmlFor="loan-applicant-phone">Phone number</label>
                <input id="loan-applicant-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength="22" value={draft.phone} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.phone)} />
                {fieldErrors.phone && <span className="field-error">{fieldErrors.phone}</span>}
              </div>
              <div className="f">
                <label htmlFor="loan-applicant-address">Residential or business address</label>
                <input id="loan-applicant-address" name="address" type="text" autoComplete="street-address" maxLength="300" value={draft.address} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.address)} />
                {fieldErrors.address && <span className="field-error">{fieldErrors.address}</span>}
              </div>
              <div className="f loan-purpose-field">
                <label htmlFor="loan-identity-file">Upload ID <span className="optional-label">(JPG, PNG, WebP, or PDF; up to 5 MB)</span></label>
                {editingId && applications.find((application) => application.id === editingId)?.idDocumentName && (
                  <span className="loan-current-file">Current file: {applications.find((application) => application.id === editingId).idDocumentName}</span>
                )}
                <input
                  id="loan-identity-file"
                  name="identityFile"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(event) => { setIdentityFile(event.target.files?.[0] || null); setFieldErrors((current) => ({ ...current, identityFile: '' })); }}
                  aria-invalid={Boolean(fieldErrors.identityFile)}
                />
                {fieldErrors.identityFile && <span className="field-error">{fieldErrors.identityFile}</span>}
              </div>
            </div>
          </fieldset>

          <fieldset className="loan-form-section">
            <legend>Loan details</legend>
          <div className="loan-form-grid">
            <div className="f">
              <label htmlFor="loan-type">Loan type</label>
              <select id="loan-type" name="loanType" value={draft.loanType} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.loanType)}>
                <option value="">Select loan type</option>
                {LOAN_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
              {fieldErrors.loanType && <span className="field-error">{fieldErrors.loanType}</span>}
            </div>
            <div className="f">
              <label htmlFor="loan-amount">Requested amount</label>
              <div className="loan-amount-field">
                <select aria-label="Currency" name="currency" value={draft.currency} onChange={updateDraft}>
                  {CURRENCIES.map((currency) => <option value={currency} key={currency}>{currency}</option>)}
                </select>
                <input id="loan-amount" name="amount" type="number" min="0.01" step="0.01" inputMode="decimal" value={draft.amount} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.amount)} />
              </div>
              {fieldErrors.amount && <span className="field-error">{fieldErrors.amount}</span>}
            </div>
            <div className="f">
              <label htmlFor="loan-term">Repayment term (months)</label>
              <input id="loan-term" name="termMonths" type="number" min="1" max="360" step="1" value={draft.termMonths} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.termMonths)} />
              {fieldErrors.termMonths && <span className="field-error">{fieldErrors.termMonths}</span>}
            </div>
            <div className="f loan-purpose-field">
              <label htmlFor="loan-purpose">Purpose of loan</label>
              <textarea id="loan-purpose" name="purpose" rows="3" maxLength="600" value={draft.purpose} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.purpose)} />
              <span className="loan-character-count">{draft.purpose.length}/600</span>
              {fieldErrors.purpose && <span className="field-error">{fieldErrors.purpose}</span>}
            </div>
          </div>
          </fieldset>
          <button className="btn" type="submit" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Submit application'}</button>
        </form>
      )}

      <div className="loan-table-wrap">
        <table className="loan-table">
          <thead>
            <tr>
              <th scope="col">Applicant</th>
              <th scope="col">Loan type</th>
              <th scope="col">Amount requested</th>
              <th scope="col">Term</th>
              <th scope="col">Date submitted</th>
              <th scope="col">Status</th>
              <th scope="col">ID</th>
              <th scope="col"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="8" className="loan-table-message">Loading your applications…</td></tr>
            ) : applications.length === 0 ? (
              <tr><td colSpan="8" className="loan-table-message">You have not submitted any loan applications yet.</td></tr>
            ) : applications.map((application) => (
              <tr key={application.id}>
                <td data-label="Applicant">{application.applicantName}</td>
                <td data-label="Loan type">{application.loanType}</td>
                <td data-label="Amount requested">{formatAmount(application.amount, application.currency)}</td>
                <td data-label="Term">{application.termMonths} months</td>
                <td data-label="Date submitted">{formatDate(application.createdAt)}</td>
                <td data-label="Status"><span className={`loan-status ${application.status === 'Pending' ? 'pending' : 'reviewed'}`}>{application.status || 'Pending'}</span></td>
                <td data-label="ID">{application.idDocumentPath ? <button type="button" className="loan-row-button" onClick={() => downloadIdentity(application)} disabled={downloadingId === application.id}>{downloadingId === application.id ? 'Loading…' : 'Download'}</button> : '—'}</td>
                <td data-label="Actions" className="loan-row-actions">
                  {application.status === 'Pending' ? (
                    <>
                      <button type="button" className="loan-row-button" onClick={() => openEditForm(application)} aria-label={`Edit ${application.loanType} application`}>Edit</button>
                      {confirmDeleteId === application.id ? (
                        <span className="loan-delete-confirm">
                          <span>Delete?</span>
                          <button type="button" className="loan-row-button danger" onClick={() => removeApplication(application)} disabled={Boolean(deletingId)}>Yes</button>
                          <button type="button" className="loan-row-button" onClick={() => setConfirmDeleteId(null)} disabled={Boolean(deletingId)}>No</button>
                        </span>
                      ) : (
                        <button type="button" className="loan-row-button danger" onClick={() => setConfirmDeleteId(application.id)}>Delete</button>
                      )}
                    </>
                  ) : <span className="loan-readonly-note">Under review</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="loan-data-note">Applications are private to your account. You can edit or delete a request while it is pending review.</p>
    </div>
  );
}
