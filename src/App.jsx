import { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import LandingPage from './Components/LandingPage/landing.jsx'
import ClientMain from './Components/ClientPortal/ClientMain.jsx'
import AdminMain from './Components/AdminPortal/AdminMain.jsx'
import AdminLogin from './Components/AdminPortal/AdminLogin.jsx'
import AdminRegistration from './Components/AdminPortal/AdminRegistration.jsx'
import { auth, db } from './Components/Auth/firebase.js'

function App() {
  const [route, setRoute] = useState(() => window.location.hash.slice(1) || 'home')
  const isAdminRoute = route === 'admin' || route === 'adminmain'
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [adminAccess, setAdminAccess] = useState(false)
  const [adminCheckReady, setAdminCheckReady] = useState(false)

  useEffect(() => {
    let authCheck = 0
    let unsubscribeAdmin = () => {}
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      const checkId = ++authCheck
      unsubscribeAdmin()
      setUser(currentUser)
      setAdminAccess(false)
      setAdminCheckReady(false)
      setAuthReady(true)
      if (!currentUser) {
        setAdminCheckReady(true)
        return
      }
      unsubscribeAdmin = onSnapshot(doc(db, 'admins', currentUser.uid), (adminRecord) => {
        if (checkId !== authCheck) return
        setAdminAccess(adminRecord.exists() && adminRecord.data().active === true)
        setAdminCheckReady(true)
      }, () => {
        if (checkId !== authCheck) return
        setAdminAccess(false)
        setAdminCheckReady(true)
      })
    })
    const updateRoute = () => setRoute(window.location.hash.slice(1) || 'home')
    window.addEventListener('hashchange', updateRoute)
    return () => {
      unsubscribeAuth()
      unsubscribeAdmin()
      window.removeEventListener('hashchange', updateRoute)
    }
  }, [])

  useEffect(() => {
    if (authReady && route === 'clientmain' && !user) {
      window.location.hash = '#login'
    }
  }, [authReady, route, user])

  useEffect(() => {
    if (authReady && isAdminRoute && !user) {
      window.location.hash = '#admin-login'
    }
  }, [authReady, isAdminRoute, user])

  useEffect(() => {
    if (authReady && adminCheckReady && route === 'admin-login' && user && adminAccess) {
      window.location.hash = '#adminmain'
    }
  }, [authReady, adminCheckReady, route, user, adminAccess])

  if (route === 'admin-login') {
    return <AdminLogin user={user} adminCheckReady={adminCheckReady} adminAccess={adminAccess} />
  }

  if (route === 'admin-register') {
    return <AdminRegistration user={user} />
  }

  if (isAdminRoute) {
    if (!authReady || !adminCheckReady) return <main className="client-portal-loading" role="status">Checking administrator access…</main>
    if (!user) return <LandingPage />
    if (!adminAccess) {
      return (
        <main className="admin-access-denied">
          <p className="client-page-kicker">Restricted area</p>
          <h1>Administrator access required</h1>
          <p>This account is not authorized to open the admin portal.</p>
          <a className="btn" href="#home">Return to the website</a>
        </main>
      )
    }
    return <AdminMain user={user} onSignOut={() => signOut(auth)} />
  }

  if (route === 'clientmain') {
    if (!authReady) return <main className="client-portal-loading" role="status">Loading your client session…</main>
    if (!user) return <LandingPage />

    return (
      <ClientMain
        user={user}
        onSignOut={async () => {
          await signOut(auth)
          window.location.hash = '#login'
        }}
      />
    )
  }

  return <LandingPage />
}

export default App
