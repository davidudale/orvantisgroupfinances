import { useCallback, useEffect, useState } from 'react'
import { collection, deleteDoc, doc, getDocs, query, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { db } from '../Auth/firebase.js'

const EMPTY_PROFILE = { uid: '', fullName: '', email: '', contact: '', address: '', occupation: '' }

function formatDate(timestamp) {
  if (!timestamp?.toDate) return '—'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(timestamp.toDate())
}

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [profile, setProfile] = useState(EMPTY_PROFILE)
  const [deleteUser, setDeleteUser] = useState(null)

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const snapshot = await getDocs(query(collection(db, 'users')))
      setUsers(snapshot.docs
        .map((item) => ({ id: item.id, ...item.data() }))
        .sort((left, right) => (right.updatedAt?.toMillis?.() || 0) - (left.updatedAt?.toMillis?.() || 0)))
    } catch (loadError) {
      setError(loadError?.code === 'permission-denied'
        ? 'You do not have permission to manage client profiles. Confirm administrator access and Firestore rules.'
        : 'Could not load client profiles. Refresh and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadUsers() }, [loadUsers])

  const beginCreate = () => {
    setEditingUser(null)
    setProfile(EMPTY_PROFILE)
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  const beginEdit = (user) => {
    setEditingUser(user)
    setProfile({
      uid: user.uid || user.id,
      fullName: user.fullName || user.name || '',
      email: user.email || '',
      contact: user.contact || user.phone || '',
      address: user.address || '',
      occupation: user.occupation || '',
    })
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  const updateField = (event) => {
    setProfile((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    const cleanProfile = {
      uid: (profile.uid || '').trim(),
      fullName: profile.fullName.trim(),
      email: profile.email.trim().toLowerCase(),
      contact: profile.contact.trim(),
      address: profile.address.trim(),
      occupation: profile.occupation.trim(),
    }
    if (!cleanProfile.uid || cleanProfile.fullName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanProfile.email)) {
      setError('Enter a user ID, full name, and valid email address.')
      return
    }
    setSaving(true)
    try {
      if (editingUser) {
        await updateDoc(doc(db, 'users', editingUser.id), { ...cleanProfile, updatedAt: serverTimestamp() })
        setNotice('Client profile updated.')
      } else {
        await setDoc(doc(db, 'users', cleanProfile.uid), {
          ...cleanProfile,
          role: 'client',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
        setNotice('Client profile created in the users collection.')
      }
      setFormOpen(false)
      setEditingUser(null)
      setProfile(EMPTY_PROFILE)
      await loadUsers()
    } catch (saveError) {
      setError(saveError?.code === 'permission-denied'
        ? 'Confirm that the latest admin profile rules are deployed.'
        : 'Could not save this client profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const removeProfile = async () => {
    if (!deleteUser) return
    setError('')
    setNotice('')
    setSaving(true)
    try {
      await deleteDoc(doc(db, 'users', deleteUser.id))
      setNotice('Client profile document deleted. ')
      setDeleteUser(null)
      await loadUsers()
    } catch (deleteError) {
      setError(deleteError?.code === 'permission-denied'
        ? 'Firestore rejected this deletion. Confirm that the latest admin profile rules are deployed.'
        : 'Could not delete this client profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-loan-applications">
      <div className="admin-page-heading">
        <div>
          <span className="client-page-kicker">Administration</span>
          <h1 id="admin-title">User management</h1>
          <p className="client-page-intro">Create, view, update, and remove client profile records.</p>
        </div>
        <div className="admin-user-actions">
          <button className="admin-refresh-button" type="button" onClick={loadUsers} disabled={loading}>Refresh</button>
          <button className="admin-user-create-button" type="button" onClick={beginCreate}>Add client profile</button>
        </div>
      </div>
      <p className="admin-user-directory-note">This table reads Firestore users. Registration creates a profile at users/{'{uid}'}. </p>
      {error && <p className="login-message login-error" role="alert">{error}</p>}
      {notice && <p className="login-message login-notice" role="status">{notice}</p>}

      {formOpen && (
        <form className="admin-user-form" onSubmit={saveProfile}>
          <div className="admin-user-form-heading">
            <h2>{editingUser ? 'Edit client profile' : 'Add client profile'}</h2>
            <button className="admin-refresh-button" type="button" onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
          <div className="admin-user-form-grid">
            <label>user ID<input name="uid" required disabled={Boolean(editingUser)} value={profile.uid} onChange={updateField} /></label>
            <label>Full name<input name="fullName" required minLength="2" maxLength="100" value={profile.fullName} onChange={updateField} /></label>
            <label>Email<input name="email" required type="email" maxLength="254" value={profile.email} onChange={updateField} /></label>
            <label>Contact<input name="contact" type="tel" maxLength="30" value={profile.contact} onChange={updateField} /></label>
            <label>Address<input name="address" maxLength="300" value={profile.address} onChange={updateField} /></label>
            <label>Occupation<input name="occupation" maxLength="100" value={profile.occupation} onChange={updateField} /></label>
          </div>
          <button className="admin-user-create-button" type="submit" disabled={saving}>{saving ? 'Saving…' : editingUser ? 'Save changes' : 'Create profile'}</button>
        </form>
      )}

      {deleteUser && (
        <div className="admin-user-delete-confirm" role="alertdialog" aria-modal="true" aria-labelledby="delete-profile-title">
          <h2 id="delete-profile-title">Delete this client profile?</h2>
          <p>This removes the profile record for {deleteUser.fullName || deleteUser.name || deleteUser.email}. Their sign-in account and loan applications are not deleted.</p>
          <button className="admin-user-delete-button" type="button" onClick={removeProfile} disabled={saving}>{saving ? 'Deleting…' : 'Delete profile'}</button>
          <button className="admin-refresh-button" type="button" onClick={() => setDeleteUser(null)} disabled={saving}>Cancel</button>
        </div>
      )}

      <div className="admin-table-wrap">
        <table className="admin-data-table">
          <thead>
            <tr><th scope="col">Full name</th><th scope="col">Email</th><th scope="col">Contact</th><th scope="col">Address</th><th scope="col">Occupation</th><th scope="col">Updated</th><th scope="col">Actions</th></tr>
          </thead>
          <tbody>
            {loading && users.length === 0 ? (
              <tr><td colSpan="7" className="admin-table-empty">Loading client profiles…</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan="7" className="admin-table-empty">No client profiles yet. Select “Add client profile” to create one.</td></tr>
            ) : users.map((client) => (
              <tr key={client.id}>
                <td data-label="Full name">{client.fullName || client.name || '—'}</td>
                <td data-label="Email">{client.email || '—'}</td>
                <td data-label="Contact">{client.contact || client.phone || '—'}</td>
                <td data-label="Address">{client.address || '—'}</td>
                <td data-label="Occupation">{client.occupation || '—'}</td>
                <td data-label="Updated">{formatDate(client.updatedAt)}</td>
                <td data-label="Actions"><div className="admin-user-row-actions"><button type="button" onClick={() => beginEdit(client)}>Edit</button><button type="button" onClick={() => setDeleteUser(client)}>Delete</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
