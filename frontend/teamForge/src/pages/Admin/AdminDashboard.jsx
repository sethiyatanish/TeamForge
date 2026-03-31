import { useState, useEffect } from 'react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import { getAllCompanies } from '../../api/companyApi'
import { getAllProjects } from '../../api/projectApi'

const AdminDashboard = () => {
  const [companies, setCompanies] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [compRes, projRes] = await Promise.all([
          getAllCompanies(),
          getAllProjects()
        ])
        setCompanies(compRes.data.data || [])
        setProjects(projRes.data.data || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const stats = [
    {
      label: 'Total Companies',
      value: companies.length,
      color: '#e7f5ff',
      textColor: '#1971c2',
      icon: '🏢'
    },
    {
      label: 'Total Projects',
      value: projects.length,
      color: '#ebfbee',
      textColor: '#2b8a3e',
      icon: '📁'
    },
    {
      label: 'Contractual Projects',
      value: projects.filter(
        p => p.projectType === 'CONTRACTUAL'
      ).length,
      color: '#fff3bf',
      textColor: '#e67700',
      icon: '📋'
    },
    {
      label: 'Permanent Projects',
      value: projects.filter(
        p => p.projectType === 'PERMANENT'
      ).length,
      color: '#f3f0ff',
      textColor: '#6741d9',
      icon: '🔒'
    }
  ]

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div className="main-content">
        <Navbar title="Admin Dashboard" />

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border
                            text-primary" />
          </div>
        ) : (
          <>
            {/* Stats Row */}
            <div className="row g-3 mb-4">
              {stats.map((stat, i) => (
                <div className="col-md-3" key={i}>
                  <div className="stat-card">
                    <div className="stat-icon"
                      style={{
                        background: stat.color,
                        color: stat.textColor
                      }}>
                      {stat.icon}
                    </div>
                    <div className="stat-value">
                      {stat.value}
                    </div>
                    <div className="stat-label">
                      {stat.label}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Companies Table */}
            <div className="card-custom">
              <div className="card-custom-title">
                Recent Companies
              </div>
              {companies.length === 0 ? (
                <div className="empty-state">
                  <p>No companies yet. Create one first.</p>
                </div>
              ) : (
                <table className="table
                                  table-custom w-100">
                  <thead>
                    <tr>
                      <th>Company Name</th>
                      <th>Industry</th>
                      <th>Created At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {companies.map(c => (
                      <tr key={c.id}>
                        <td>
                          <strong>{c.name}</strong>
                        </td>
                        <td>
                          {c.industry || '—'}
                        </td>
                        <td>
                          {c.createdAt
                            ? new Date(c.createdAt)
                                .toLocaleDateString()
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Recent Projects Table */}
            <div className="card-custom">
              <div className="card-custom-title">
                All Projects
              </div>
              {projects.length === 0 ? (
                <div className="empty-state">
                  <p>No projects yet.</p>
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
                            p.projectType === 'PERMANENT'
                              ? 'badge-permanent'
                              : 'badge-contractual'
                          }>
                            {p.projectType}
                          </span>
                        </td>
                        <td>
                          ₹{p.actualRevenue
                              ?.toLocaleString('en-IN')}
                        </td>
                        <td>
                          <span className="badge
                            bg-success bg-opacity-10
                            text-success"
                            style={{
                              padding: '4px 10px',
                              borderRadius: 20,
                              fontSize: 12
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
          </>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard