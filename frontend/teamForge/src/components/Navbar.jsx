import { useAuth } from '../context/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'

const Navbar = ({ title }) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const getInitials = (name) => {
    if (!name) return 'U'
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  const toggleSidebar = () => {
    document.body.classList.toggle('sidebar-open')
  }

  const isDashboard = location.pathname === '/agent' || location.pathname === '/admin'

  return (
    <div className="topbar">
      <div className="d-flex align-items-center">
        <button className="sidebar-toggler" onClick={toggleSidebar}>
          ☰
        </button>
        <div className="topbar-title">{title}</div>
        {!isDashboard && (
          <button 
            onClick={() => navigate(user?.role === 'ADMIN' ? '/admin' : '/agent')}
            className="btn btn-sm btn-outline-secondary ms-3 d-none d-md-flex align-items-center"
            style={{ borderRadius: '8px', fontSize: '12px', fontWeight: 600 }}
          >
            ← Back to Dashboard
          </button>
        )}
      </div>
      <div className="dropdown-custom">
        <div className="avatar-circle">
          {getInitials(user?.name)}
        </div>
        <div className="dropdown-menu-custom">
          <div style={{ padding: '8px 16px', borderBottom: '1px solid #f1f5f9', marginBottom: 4 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: '#64748b' }}>{user?.email}</div>
          </div>
          <a href="#" className="dropdown-item-custom">My Profile</a>
          <a href="#" className="dropdown-item-custom">Account Settings</a>
          <div style={{ borderTop: '1px solid #f1f5f9', marginTop: 4 }}>
            <button 
              onClick={handleLogout}
              className="dropdown-item-custom w-100 text-start border-0 bg-transparent"
              style={{ color: '#ef4444' }}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Navbar
