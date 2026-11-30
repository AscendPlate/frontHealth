import { useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { Dashboard, Login, Products, Recommendations, RegisterPolicy, Signup } from './pages.jsx'

function readStoredUser() {
  try {
    const raw = localStorage.getItem('user')
    return raw && raw !== 'undefined' ? JSON.parse(raw) : null
  } catch {
    localStorage.removeItem('user')
    return null
  }
}

function App() {
  
  const [user, setUser] = useState(readStoredUser)
  const navigate = useNavigate()
  const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); navigate('/') }
  return <div className="shell">
    <header className="topbar"><Link className="brand" to="/">HealthDekho</Link><nav>
      <NavLink to="/products">Products</NavLink>
      {user ? <><NavLink to="/dashboard">Dashboard</NavLink><NavLink to="/recommendations">Recommendations</NavLink><button className="link-button" onClick={logout}>Sign out</button></> : <><NavLink to="/login">Sign in</NavLink><NavLink to="/signup">Create account</NavLink></>}
    </nav></header>
    <main><Routes>
      <Route path="/" element={<Navigate to="/products" replace />} />
      <Route path="/products" element={<Products />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login onLogin={setUser} />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" replace />} />
      <Route path="/recommendations" element={user ? <Recommendations /> : <Navigate to="/login" replace />} />
      <Route path="/register-policy" element={user ? <RegisterPolicy /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<section className="panel"><h1>Page not found</h1><Link to="/products">Browse products</Link></section>} />
    </Routes></main>
    <footer>HealthDekho · Insurance, made clear</footer>
  </div>
}

export default App
