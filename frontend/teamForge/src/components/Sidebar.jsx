import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMyCompany } from '../api/companyApi'

const AdminLinks = () => (
  <>
    <NavLink to="/admin" end
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Dashboard
    </NavLink>
    <NavLink to="/admin/companies"
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Companies
    </NavLink>
    <NavLink to="/admin/create-agent"
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Create Agent
    </NavLink>
  </>
)

const AgentLinks = () => (
  <>
    <NavLink to="/agent" end
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Dashboard
    </NavLink>
    <NavLink to="/agent/projects"
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Projects
    </NavLink>
    <NavLink to="/agent/employees"
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Employees
    </NavLink>
    <NavLink to="/agent/assignments"
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Assignments
    </NavLink>
    <NavLink to="/agent/expenses"
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Expenses
    </NavLink>
    <NavLink to="/agent/financials"
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Financials
    </NavLink>
  </>
)

const Sidebar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [companyName, setCompanyName] = useState('')

  useEffect(() => {
    if (user?.role === 'AGENT') {
      getMyCompany()
        .then(res =>
          setCompanyName(res.data.data?.name || ''))
        .catch(() => {})
    }
  }, [user])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        Team<span>Forge</span>
      </div>

      <div style={{ padding: '10px 0' }}>
        {user?.role === 'ADMIN'
          ? <AdminLinks />
          : <AgentLinks />}
      </div>

      <div style={{
        position: 'absolute', bottom: 0,
        width: '100%',
        borderTop: '1px solid #2d3f54',
        padding: '16px 20px'
      }}>
        <div style={{
          fontSize: '13px', color: '#ffffff',
          fontWeight: 600, marginBottom: 2
        }}>
          {user?.name}
        </div>

        {user?.role === 'AGENT' && companyName && (
          <div style={{
            fontSize: '11px',
            color: '#4dabf7',
            marginBottom: 4
          }}>
            {companyName}
          </div>
        )}

        <div style={{
          fontSize: '11px',
          color: '#adb5bd',
          marginBottom: 12
        }}>
          {user?.role}
        </div>

        <button
          className="btn btn-sm
                     btn-outline-danger w-100"
          onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  )
}

export default Sidebar