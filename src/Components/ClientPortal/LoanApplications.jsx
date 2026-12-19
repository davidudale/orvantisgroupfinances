import { useTranslation } from 'react-i18next'
import { useEffect, useMemo, useRef, useState } from 'react';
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
  where,
} from 'firebase/firestore';
import { deleteObject, getBlob, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from '../Auth/firebase.js';

const EMPTY_DRAFT = {
  applicantName: '',
  address: '',
  phone: '',
  email: '',
  occupation: '',
  loanType: '',
  amount: '',
  currency: 'USD',
  purpose: '',
  termMonths: '',
};

const LOAN_TYPES = ['Humanitarian Aid', 'Business Loan'];
const CURRENCIES = ['USD',  'GBP', 'EUR'];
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
    return 'Storage rejected the loan record. Confirm that Cloud Firestore is enabled and the current firestore.rules have been deployed.';
  }
  if (error?.code === 'storage/unauthorized') return 'The ID upload was rejected. Confirm that Cloud Storage is enabled and the current storage.rules have been deployed.';
  if (error?.code === 'storage/bucket-not-found' || error?.code === 'storage/project-not-found') {
    return 'The ID upload service is not set up yet. Create or enable the Storage bucket for this project.';
  }
  if (error?.code === 'storage/quota-exceeded') return 'Storage has reached its quota. Please contact support.';
  if (error?.code === 'storage/object-not-found') return 'The ID file could not be found. Edit the application and upload it again.';
  if (error?.code === 'unavailable') return 'The loan service is temporarily unavailable. Check your connection and try again.';
  const code = error?.code ? ` (${error.code})` : '';
  const detail = error?.message ? ` ${error.message}` : '';
  return `We could not complete that loan request${code}.${detail}`;
}

export default function LoanApplications({ user }) {
  const { t } = useTranslation()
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
  const migratingIds = useRef(new Set());
  const applicationsRef = useMemo(
    () => collection(db, 'loanApplications'),
    [],
  );
  const legacyApplicationsRef = useMemo(
    () => collection(db, 'users', user.uid, 'loanApplications'),
    [user.uid],
  );

  useEffect(() => {
    setLoading(true);
    let rootApplications = [];
    let legacyApplications = [];
    let rootLoaded = false;
    let legacyLoaded = false;
    let legacyDocuments = [];
    const publishApplications = () => {
      const migratedIds = new Set(rootApplications.filter((application) => application.legacyMigration && application.userId === user.uid).map((application) => application.id));
      const visibleLegacy = legacyApplications.filter((application) => !migratedIds.has(application.id));
      const combined = [...rootApplications, ...visibleLegacy]
        .sort((left, right) => (right.createdAt?.toMillis?.() || 0) - (left.createdAt?.toMillis?.() || 0));
      setApplications(combined);
      if (rootLoaded && legacyLoaded) setLoading(false);
    };
    const migrateLegacyApplications = async (legacyDocuments) => {
      for (const legacyDocument of legacyDocuments) {
        if (migratingIds.current.has(legacyDocument.id)) continue;
        if (rootApplications.some((application) => application.id === legacyDocument.id)) continue;
        migratingIds.current.add(legacyDocument.id);
        try {
          const rootDocument = doc(applicationsRef, legacyDocument.id);
          await setDoc(rootDocument, {
            ...legacyDocument.data(),
            userId: user.uid,
            legacyMigration: true,
          });
        } catch (migrationError) {
          setActionError(firestoreMessage(migrationError));
        } finally {
          migratingIds.current.delete(legacyDocument.id);
        }
      }
    };
    const unsubscribeRoot = onSnapshot(
      query(applicationsRef, where('userId', '==', user.uid)),
      (snapshot) => {
        rootApplications = snapshot.docs.map((item) => ({ id: item.id, ref: item.ref, ...item.data() }));
        rootLoaded = true;
        publishApplications();
        setActionError('');
        if (legacyLoaded) void migrateLegacyApplications(legacyDocuments);
      },
      (error) => {
        setActionError(firestoreMessage(error));
        rootLoaded = true;
        publishApplications();
      },
    );
    const unsubscribeLegacy = onSnapshot(
      query(legacyApplicationsRef, orderBy('createdAt', 'desc')),
      (snapshot) => {
        legacyDocuments = snapshot.docs;
        legacyApplications = snapshot.docs.map((item) => ({ id: item.id, ref: item.ref, ...item.data() }));
        legacyLoaded = true;
        publishApplications();
        setLoading(false);
        if (rootLoaded) void migrateLegacyApplications(snapshot.docs);
      },
      (error) => {
        setActionError(firestoreMessage(error));
        legacyLoaded = true;
        publishApplications();
      },
    );
    return () => {
      unsubscribeRoot();
      unsubscribeLegacy();
    };
  }, [applicationsRef, legacyApplicationsRef, user.uid]);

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
      occupation: application.occupation || '',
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
    if (draft.occupation.trim().length < 2 || draft.occupation.trim().length > 100) nextErrors.occupation = 'Enter your occupation.';
    if (!LOAN_TYPES.includes(draft.loanType)) nextErrors.loanType = 'Choose a loan type/Aid.';
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000000000) nextErrors.amount = 'Enter an amount greater than zero.';
    if (!CURRENCIES.includes(draft.currency)) nextErrors.currency = 'Choose a supported currency.';
    if (draft.purpose.trim().length < 10) nextErrors.purpose = 'Describe the loan/Aid purpose in at least 10 characters.';
    if (!Number.isInteger(termMonths) || termMonths < 1 || termMonths > 360) nextErrors.termMonths = 'Enter a term from 1 to 360 months.';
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
      occupation: draft.occupation.trim(),
      loanType: draft.loanType,
      amount: Number(draft.amount),
      currency: draft.currency,
      purpose: draft.purpose.trim(),
      termMonths: Number(draft.termMonths),
    };

    let uploadedPath = '';
    let attachmentUploaded = false;
    let recordSaved = false;
    const existing = editingId ? applications.find((application) => application.id === editingId) : null;
    const applicationRef = editingId ? existing?.ref : doc(applicationsRef);
    try {
      if (editingId) {
        if (!existing || existing.status !== 'Pending') {
          throw new Error('Only pending applications can be edited.');
        }
        await updateDoc(applicationRef, {
          ...details,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(applicationRef, {
          ...details,
          userId: user.uid,
          status: 'Pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      recordSaved = true;

      let attachmentWarning = '';
      if (identityFile) {
        try {
          const safeFileName = identityFile.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-100) || 'identity-document';
          uploadedPath = `users/${user.uid}/loanApplications/${applicationRef.id}/identity/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeFileName}`;
          await uploadBytes(ref(storage, uploadedPath), identityFile, { contentType: identityFile.type });
          attachmentUploaded = true;
          await updateDoc(applicationRef, {
            idDocumentPath: uploadedPath,
            idDocumentName: identityFile.name,
            updatedAt: serverTimestamp(),
          });
          if (existing?.idDocumentPath) {
            try { await deleteObject(ref(storage, existing.idDocumentPath)); } catch { /* Keep the saved replacement if an old file is already missing. */ }
          }
        } catch (attachmentError) {
          if (attachmentUploaded) {
            try { await deleteObject(ref(storage, uploadedPath)); } catch { /* Best-effort cleanup if file metadata could not be saved. */ }
          }
          attachmentWarning = `The loan/Aid application was saved, but the optional ID upload failed. ${firestoreMessage(attachmentError)}`;
        }
      }

      setNotice(attachmentWarning || (editingId ? 'Loan application updated' : 'Loan application submitted successfully'));
      setFormOpen(false);
      setEditingId(null);
      setDraft(EMPTY_DRAFT);
      setIdentityFile(null);
      setFieldErrors({});
    } catch (error) {
      if (uploadedPath && attachmentUploaded && !recordSaved) {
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
      await deleteDoc(application.ref);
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
          <h1>Loan/Aid Applications</h1>
          <p className="client-page-intro">Review and manage your loan/Aid requests.</p>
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
          
            <legend className='Legend-heading'>Personal information</legend>
            <div className="loan-form-grid">
              <div className="f">
                <label htmlFor="loan-applicant-name">{t("Full name")}</label>
                <input id="loan-applicant-name" name="applicantName" type="text" autoComplete="name" maxLength="100" value={draft.applicantName} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.applicantName)} />
                {fieldErrors.applicantName && <span className="field-error">{fieldErrors.applicantName}</span>}
              </div>
              <div className="f">
                <label htmlFor="loan-applicant-email">{t("Email address")}</label>
                <input id="loan-applicant-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength="254" value={draft.email} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.email)} />
                {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
              </div>
              <div className="f">
                <label htmlFor="loan-applicant-phone">Contact</label>
                <input id="loan-applicant-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength="22" value={draft.phone} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.phone)} />
                {fieldErrors.phone && <span className="field-error">{fieldErrors.phone}</span>}
              </div>
              <div className="f">
                <label htmlFor="loan-applicant-address">Residential or business address</label>
                <input id="loan-applicant-address" name="address" type="text" autoComplete="street-address" maxLength="300" value={draft.address} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.address)} />
                {fieldErrors.address && <span className="field-error">{fieldErrors.address}</span>}
              </div>
              <div className="f">
                <label htmlFor="loan-applicant-occupation">Occupation</label>
                <input id="loan-applicant-occupation" name="occupation" type="text" autoComplete="organization-title" maxLength="100" value={draft.occupation} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.occupation)} />
                {fieldErrors.occupation && <span className="field-error">{fieldErrors.occupation}</span>}
              </div>
              <div className="f">
                <label htmlFor="loan-application-status">Status</label>
                <input id="loan-application-status" type="text" value={editingId ? (applications.find((application) => application.id === editingId)?.status || 'Pending') : 'Pending'} readOnly aria-readonly="true" />
                <span className="loan-character-count">Status is updated by the Orvantis team.</span>
              </div>
              {/*<div className="f loan-purpose-field">
                <label htmlFor="loan-identity-file">Upload ID <span className="optional-label">(optional; JPG, PNG, WebP, or PDF up to 5 MB)</span></label>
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
              </div>*/}
            </div>
          

          
            <legend className='Legend-heading'>Loan details</legend>
          <div className="loan-form-grid">
            <div className="f">
              <label htmlFor="loan-type">Loan type/Aid</label>
              <select id="loan-type" name="loanType" value={draft.loanType} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.loanType)}>
                <option value="">Select loan type/Aid</option>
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
              <label htmlFor="loan-purpose">Purpose of loan/Aid</label>
              <textarea id="loan-purpose" name="purpose" rows="3" maxLength="600" value={draft.purpose} onChange={updateDraft} aria-invalid={Boolean(fieldErrors.purpose)} />
              <span className="loan-character-count">{draft.purpose.length}/600</span>
              {fieldErrors.purpose && <span className="field-error">{fieldErrors.purpose}</span>}
            </div>
          </div>
          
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
              {/*<th scope="col">ID</th>*/}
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
               {/* <td data-label="ID">{application.idDocumentPath ? <button type="button" className="loan-row-button" onClick={() => downloadIdentity(application)} disabled={downloadingId === application.id}>{downloadingId === application.id ? 'Loading…' : 'Download'}</button> : '—'}</td>*/}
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
