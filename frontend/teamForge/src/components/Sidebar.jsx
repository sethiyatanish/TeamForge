import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMyCompany } from '../api/companyApi'

const closeSidebar = () => {
  document.body.classList.remove('sidebar-open')
}

const AdminLinks = () => (
  <>
    <NavLink to="/admin" end
      onClick={closeSidebar}
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Dashboard
    </NavLink>
    <NavLink to="/admin/agent-requests"
      onClick={closeSidebar}
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Agent Requests
    </NavLink>
    <NavLink to="/admin/companies"
      onClick={closeSidebar}
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Companies
    </NavLink>
    <NavLink to="/admin/create-agent"
      onClick={closeSidebar}
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Create Agent
    </NavLink>
  </>
)

const AgentLinks = () => (
  <>
    <NavLink to="/agent" end
      onClick={closeSidebar}
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Dashboard
    </NavLink>
    <NavLink to="/agent/projects"
      onClick={closeSidebar}
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Projects
    </NavLink>
    <NavLink to="/agent/assignments"
      onClick={closeSidebar}
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Assignments
    </NavLink>
    <NavLink to="/agent/employees"
      onClick={closeSidebar}
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Employees
    </NavLink>
    <NavLink to="/agent/expenses"
      onClick={closeSidebar}
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Expenses
    </NavLink>
    <NavLink to="/agent/financials"
      onClick={closeSidebar}
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`}>
      Financials
    </NavLink>
  </>
)

const Sidebar = () => {
  const { user } = useAuth()
  const [companyName, setCompanyName] = useState('')

  useEffect(() => {
    if (user?.role === 'AGENT') {
      getMyCompany()
        .then(res =>
          setCompanyName(res.data.data?.name || ''))
        .catch(() => {})
    }
  }, [user])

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

      {user?.role === 'AGENT' && companyName && (
        <div style={{
          position: 'absolute',
          bottom: '24px',
          left: '24px',
          right: '24px',
          padding: '16px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '12px',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
            Current Company
          </div>
          <div style={{ fontSize: '14px', color: '#ffffff', fontWeight: 600 }}>
            {companyName}
          </div>
        </div>
      )}
    </div>
  )
}

export default Sidebar
