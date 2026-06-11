import { useState, useEffect } from 'react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import { useAuth } from '../../context/AuthContext'
import {
  getCompanyFinancialSummary
} from '../../api/companyApi'
import {
  getMyProjects,
  getProjectFinancials
} from '../../api/projectApi'

const Financials = () => {
  const { user } = useAuth()
  const [summary, setSummary] = useState(null)
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedProject, setSelectedProject] =
    useState(null)
  const [projectFin, setProjectFin] = useState(null)
  const [projFinLoading, setProjFinLoading] =
    useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sumRes, projRes] =
          await Promise.all([
            getCompanyFinancialSummary(
              user.companyId),
            getMyProjects()
          ])
        setSummary(sumRes.data.data)
        setProjects(projRes.data.data || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    if (user?.companyId) fetchData()
  }, [user])

  const handleSelectProject = async (project) => {
    setSelectedProject(project)
    setProjectFin(null)
    setProjFinLoading(true)
    try {
      const res = await getProjectFinancials(
        project.id)
      setProjectFin(res.data.data)
    } catch (err) {
      console.error(err)
    } finally {
      setProjFinLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div className="main-content">
        <Navbar title="Financial Overview" />

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border
                            text-primary" />
          </div>
        ) : (
          <>
            {/* Company Summary */}
            {summary && (
              <>
                <div style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#868e96',
                  marginBottom: 12,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Company Overview
                </div>

                {/* 🔥 Updated Financial Cards */}
                <div className="row g-3 mb-4">
                  <div className="col-md-3">
                    <div className="financial-card revenue">
                      <div className="label">Total Revenue</div>
                      <div className="amount">
                        ₹{summary.totalRevenue?.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <div className="col-md-3">
                    <div className="financial-card expense">
                      <div className="label">Employee Expense</div>
                      <div className="amount" style={{ fontSize: 20 }}>
                        ₹{summary.employeeExpense?.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <div className="col-md-3">
                    <div
                      className="financial-card"
                      style={{ borderTop: '4px solid #e67700' }}
                    >
                      <div className="label" style={{ color: '#e67700' }}>
                        Infra Expense
                      </div>
                      <div
                        className="amount"
                        style={{ fontSize: 20, color: '#e67700' }}
                      >
                        ₹{summary.infraExpense?.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <div className="col-md-3">
                    <div className="financial-card profit">
                      <div className="label">Net Profit</div>
                      <div className="amount">
                        ₹{summary.netProfit?.toLocaleString('en-IN')}
                      </div>
                      <div style={{ marginTop: 8 }}>
                        <span
                          className={
                            summary.profitStatus === 'PROFIT'
                              ? 'badge-profit'
                              : 'badge-loss'
                          }
                        >
                          {summary.profitStatus}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 🔥 Monthly Performance Table */}
                <div className="card-custom">
                  <div className="card-custom-title">
                    Monthly Performance (Last 6 Months)
                  </div>
                  <div className="table-responsive">
                    <table className="table table-custom w-100">
                      <thead>
                        <tr>
                          <th>Month</th>
                          <th>Revenue</th>
                          <th>Expense</th>
                          <th>Profit / Loss</th>
                        </tr>
                      </thead>
                      <tbody>
                        {summary.monthlyBreakdown?.map((m, i) => (
                          <tr key={i}>
                            <td><strong>{m.month}</strong></td>
                            <td>₹{m.revenue?.toLocaleString('en-IN')}</td>
                            <td style={{ color: '#c92a2a' }}>₹{m.expense?.toLocaleString('en-IN')}</td>
                            <td>
                              <span className={m.profit >= 0 ? 'badge-profit' : 'badge-loss'}>
                                ₹{Math.abs(m.profit)?.toLocaleString('en-IN')} {m.profit >= 0 ? 'PROFIT' : 'LOSS'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 🔥 Expense Breakdown Row */}
                <div
                  style={{
                    background: '#f8f9fa',
                    borderRadius: 10,
                    padding: '12px 20px',
                    marginBottom: 24,
                    display: 'flex',
                    gap: 32,
                    fontSize: 13
                  }}
                >
                  <span style={{ color: '#868e96' }}>
                    Total Expense Breakdown:
                  </span>

                  <span>
                    Employee Cost{' '}
                    <strong>
                      ₹{summary.employeeExpense?.toLocaleString('en-IN')}
                    </strong>
                  </span>

                  <span>+</span>

                  <span>
                    Infrastructure{' '}
                    <strong>
                      ₹{summary.infraExpense?.toLocaleString('en-IN')}
                    </strong>
                  </span>

                  <span>=</span>

                  <span>
                    Total{' '}
                    <strong style={{ color: '#c92a2a' }}>
                      ₹{summary.totalExpense?.toLocaleString('en-IN')}
                    </strong>
                  </span>
                </div>

                {/* Existing Project Type Breakdown (UNCHANGED) */}
                <div className="row g-3 mb-4">
                  {summary.revenueByProjectType?.map((t, i) => (
                    <div className="col-md-3" key={i}>
                      <div
                        style={{
                          background: '#fff',
                          borderRadius: 12,
                          padding: '16px 20px',
                          boxShadow: '0 1px 4px rgba(0,0,0,0.06)'
                        }}
                      >
                        <div style={{ marginBottom: 8 }}>
                          <span
                            className={
                              t.projectType === 'PERMANENT'
                                ? 'badge-permanent'
                                : 'badge-contractual'
                            }
                          >
                            {t.projectType}
                          </span>
                        </div>

                        <div style={{ fontSize: 20, fontWeight: 700 }}>
                          ₹{t.totalRevenue?.toLocaleString('en-IN')}
                        </div>

                        <div
                          style={{
                            fontSize: 12,
                            color: '#868e96',
                            marginTop: 4
                          }}
                        >
                          {t.projectCount} project
                          {t.projectCount !== 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Per Project Drill Down */}
            <div className="card-custom">
              <div className="card-custom-title">
                Project-wise Breakdown
              </div>
              <p style={{
                fontSize: 13,
                color: '#868e96',
                marginBottom: 16
              }}>
                Click any project to see
                detailed expense breakdown.
              </p>
              {projects.length === 0 ? (
                <div className="empty-state">
                  <p>No projects yet.</p>
                </div>
              ) : (
                <div className="row g-3">
                  {projects.map(p => (
                    <div className="col-md-4"
                         key={p.id}>
                      <div
                        onClick={() =>
                          handleSelectProject(p)}
                        style={{
                          background:
                            selectedProject?.id
                              === p.id
                              ? '#e7f5ff'
                              : '#f8f9fa',
                          border: selectedProject?.id
                            === p.id
                            ? '2px solid #1971c2'
                            : '2px solid transparent',
                          borderRadius: 10,
                          padding: '16px',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}>
                        <div style={{
                          fontWeight: 600,
                          fontSize: 14,
                          marginBottom: 6
                        }}>
                          {p.name}
                        </div>
                        <div style={{ marginBottom: 6 }}>
                          <span className={
                            p.projectType
                              === 'PERMANENT'
                              ? 'badge-permanent'
                              : 'badge-contractual'
                          }>
                            {p.projectType}
                          </span>
                        </div>
                        <div style={{
                          fontSize: 13,
                          color: '#495057'
                        }}>
                          Revenue: ₹
                          {p.actualRevenue
                              ?.toLocaleString(
                                'en-IN')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Project Details */}
            {selectedProject && (
              <div className="card-custom scale-in">
                <div className="card-custom-title">
                  {selectedProject.name} — Financial Performance
                </div>

                {projFinLoading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary" />
                  </div>
                ) : projectFin ? (
                  <>
                    <div className="row g-4 mb-4">
                      <div className="col-md-4">
                        <div className="financial-card revenue">
                          <div className="label">Project Revenue</div>
                          <div className="amount">
                            ₹{projectFin.actualRevenue?.toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>
                      <div className="col-md-4">
                        <div className="financial-card expense">
                          <div className="label">Distributed Cost</div>
                          <div className="amount">
                            ₹{projectFin.totalExpense?.toLocaleString('en-IN')}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                            (Total Company Cost / Project Count)
                          </div>
                        </div>
                      </div>
                      <div className="col-md-4">
                        <div className="financial-card profit">
                          <div className="label">Project Contribution</div>
                          <div className="amount">
                            ₹{projectFin.netProfit?.toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div style={{ 
                      background: '#f8fafc', 
                      padding: '20px', 
                      borderRadius: '12px', 
                      fontSize: '14px', 
                      lineHeight: '1.6',
                      border: '1px solid var(--border-color)'
                    }}>
                      <h6 style={{ fontWeight: 700, marginBottom: '10px', color: 'var(--text-main)' }}>Understanding these numbers:</h6>
                      <p className="mb-0 text-muted">
                        In the distributed costing model, the <strong>Distributed Cost</strong> represents this project's equal share of the total company monthly payroll and infrastructure expenses. 
                        The <strong>Contribution</strong> shows how much this specific project contributes to the company's net bottom line after covering its share of all overheads.
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="empty-state">
                    <p>No financial data found for this project.</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default Financials