import { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import LandingPage from './Components/LandingPage/landing.jsx'
import ClientMain from './Components/ClientPortal/ClientMain.jsx'
import { auth } from './Components/Auth/firebase.js'

function App() {
  const [route, setRoute] = useState(() => window.location.hash.slice(1) || 'home')
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthReady(true)
    })
    const updateRoute = () => setRoute(window.location.hash.slice(1) || 'home')
    window.addEventListener('hashchange', updateRoute)
    return () => {
      unsubscribeAuth()
      window.removeEventListener('hashchange', updateRoute)
    }
  }, [])

  useEffect(() => {
    if (authReady && route === 'clientmain' && !user) {
      window.location.hash = '#login'
    }
  }, [authReady, route, user])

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

  return (
    <LandingPage />
  )
}

export default App
