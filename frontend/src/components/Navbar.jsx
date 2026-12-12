
import { Link, useNavigate } from 'react-router-dom'
import './Navbar.css'

function Navbar() {
  const navigate = useNavigate()

  const user = JSON.parse(localStorage.getItem('user'))

  const handleLogout = () => {
    localStorage.removeItem('user')
    navigate('/login')
    window.location.reload()
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        Find<span>It.</span>
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/items">Browse Items</Link>
        {user && (
          <>
            <Link to="/report-lost">Report Lost</Link>
            <Link to="/report-found">Report Found</Link>
            <Link to="/dashboard">Dashboard</Link>
          </>
        )}
        {user?.role === 'admin' && (
          <Link to="/admin">Admin</Link>
        )}
      </div>

      <div className="nav-actions">
        {user ? (
          <button
            onClick={handleLogout}
            className="register-btn"
          >
            Logout
          </button>
        ) : (
          <>
            <Link to="/login" className="login-link">Login</Link>
            <Link to="/register" className="register-btn">Get Started</Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
