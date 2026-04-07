import { useState, useEffect } from 'react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import { useAuth } from '../../context/AuthContext'
import { getMyProjects } from '../../api/projectApi'
import { getMyEmployees } from '../../api/employeeApi'
import {
  getCompanyFinancialSummary
} from '../../api/companyApi'

const AgentDashboard = () => {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [employees, setEmployees] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [projRes, empRes, sumRes] =
          await Promise.all([
            getMyProjects(),
            getMyEmployees(),
            getCompanyFinancialSummary(
              user.companyId)
          ])
        setProjects(projRes.data.data || [])
        setEmployees(empRes.data.data || [])
        setSummary(sumRes.data.data || null)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    if (user?.companyId) fetchAll()
  }, [user])

  const stats = [
    {
      label: 'Total Projects',
      value: projects.length,
      color: '#e7f5ff',
      textColor: '#1971c2',
      icon: '📁'
    },
    {
      label: 'Total Employees',
      value: employees.length,
      color: '#ebfbee',
      textColor: '#2b8a3e',
      icon: '👥'
    },
    {
      label: 'Total Revenue',
      value: summary
        ? `₹${summary.totalRevenue
            ?.toLocaleString('en-IN')}`
        : '₹0',
      color: '#f3f0ff',
      textColor: '#6741d9',
      icon: '💰'
    },
    {
      label: 'Net Profit',
      value: summary
        ? `₹${summary.netProfit
            ?.toLocaleString('en-IN')}`
        : '₹0',
      color: summary?.profitStatus === 'PROFIT'
        ? '#ebfbee' : '#fff5f5',
      textColor: summary?.profitStatus === 'PROFIT'
        ? '#2b8a3e' : '#c92a2a',
      icon: summary?.profitStatus === 'PROFIT'
        ? '📈' : '📉'
    }
  ]

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div className="main-content">
        <Navbar title={`Welcome, ${user?.name}`} />
          {summary && (
            <div style={{
              background: '#1e2a3a',
              borderRadius: 10,
              padding: '14px 20px',
              marginBottom: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{
                  fontSize: 11,
                  color: '#adb5bd',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: 4
                }}>
                  Your Company
                </div>
                <div style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: '#ffffff'
                }}>
                  {summary.companyName}
                </div>
              </div>
              <div style={{
                background: summary.profitStatus
                  === 'PROFIT' ? '#2b8a3e' : '#c92a2a',
                color: '#fff',
                padding: '6px 16px',
                borderRadius: 20,
                fontSize: 13,
                fontWeight: 600
              }}>
                {summary.profitStatus}
              </div>
            </div>
          )}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border
                            text-primary" />
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="row g-3 mb-4">
              {stats.map((s, i) => (
                <div className="col-md-3" key={i}>
                  <div className="stat-card">
                    <div className="stat-icon"
                      style={{
                        background: s.color,
                        color: s.textColor
                      }}>
                      {s.icon}
                    </div>
                    <div className="stat-value">
                      {s.value}
                    </div>
                    <div className="stat-label">
                      {s.label}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Projects Table */}
            <div className="card-custom">
              <div className="card-custom-title">
                My Projects
              </div>
              {projects.length === 0 ? (
                <div className="empty-state">
                  <p>No projects yet. Go to Projects
                     to create one.</p>
                </div>
              ) : (
                <table className="table
                                  table-custom w-100">
                  <thead>
                    <tr>
                      <th>Project Name</th>
                      <th>Type</th>
                      <th>Revenue</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map(p => (
                      <tr key={p.id}>
                        <td>
                          <strong>{p.name}</strong>
                        </td>
                        <td>
                          <span className={
                            p.projectType
                              === 'PERMANENT'
                              ? 'badge-permanent'
                              : 'badge-contractual'
                          }>
                            {p.projectType}
                          </span>
                        </td>
                        <td>
                          ₹{p.actualRevenue
                              ?.toLocaleString(
                                'en-IN')}
                        </td>
                        <td>
                          <span style={{
                            background: '#ebfbee',
                            color: '#2b8a3e',
                            padding: '3px 10px',
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 600
                          }}>
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Employees Table */}
            <div className="card-custom">
              <div className="card-custom-title">
                My Team
              </div>
              {employees.length === 0 ? (
                <div className="empty-state">
                  <p>No employees yet. Go to
                     Employees to add.</p>
                </div>
              ) : (
                <table className="table
                                  table-custom w-100">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Monthly Salary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map(e => (
                      <tr key={e.id}>
                        <td>
                          <strong>{e.name}</strong>
                        </td>
                        <td>{e.role}</td>
                        <td>
                          ₹{e.monthlySalary
                              ?.toLocaleString(
                                'en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default AgentDashboard