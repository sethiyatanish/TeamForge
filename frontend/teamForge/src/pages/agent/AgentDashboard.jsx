import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import { useAuth } from '../../context/AuthContext'
import { getMyProjects, updateProject, getProjectFinancials } from '../../api/projectApi'
import { getMyEmployees } from '../../api/employeeApi'
import { assignEmployee, unassignEmployee } from '../../api/assignmentApi'
import { addProjectExpense, deleteProjectExpense } from '../../api/projectExpenseApi'
import {
  getCompanyFinancialSummary
} from '../../api/companyApi'

const ProjectEditModal = ({ project, onClose, onSave, isAdmin, isAgent, allEmployees }) => {
  const [formData, setFormData] = useState({
    name: project.name,
    description: project.description || '',
    startDate: project.startDate || '',
    endDate: project.endDate || '',
    projectType: project.projectType,
    actualRevenue: project.actualRevenue,
    status: project.status
  })

  const [financials, setFinancials] = useState(null)
  const [loadingFin, setLoadingFin] = useState(true)
  const [assignForm, setAssignForm] = useState({ employeeId: '', monthsWorked: 1 })
  const [expenseForm, setExpenseForm] = useState({ description: '', amount: '', expenseDate: new Date().toISOString().split('T')[0] })

  const fetchFinancials = useCallback(async () => {
    try {
      setLoadingFin(true)
      const res = await getProjectFinancials(project.id)
      setFinancials(res.data.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingFin(false)
    }
  }, [project.id])

  useEffect(() => {
    fetchFinancials()
  }, [fetchFinancials])

  const handleAssign = async (e) => {
    e.preventDefault()
    try {
      await assignEmployee(project.id, assignForm)
      setAssignForm({ employeeId: '', monthsWorked: 1 })
      fetchFinancials()
    } catch (err) {
      alert(err.response?.data?.message || 'Assignment failed')
    }
  }

  const handleUnassign = async (employeeId) => {
    if (!window.confirm('Are you sure?')) return
    try {
      await unassignEmployee(project.id, employeeId)
      fetchFinancials()
    } catch {
      alert('Unassign failed')
    }
  }

  const handleAddExpense = async (e) => {
    e.preventDefault()
    try {
      await addProjectExpense(project.id, expenseForm)
      setExpenseForm({ description: '', amount: '', expenseDate: new Date().toISOString().split('T')[0] })
      fetchFinancials()
    } catch {
      alert('Failed to add expense')
    }
  }

  const handleDeleteExpense = async (id) => {
    if (!window.confirm('Delete this expense?')) return
    try {
      await deleteProjectExpense(id)
      fetchFinancials()
    } catch {
      alert('Failed to delete expense')
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(project.id, formData)
  }

  const canEdit = isAdmin || isAgent

  if (!project) return null

  return (
    <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1050, overflowY: 'auto' }}>
      <div className="modal-dialog modal-xl">
        <div className="modal-content card-custom" style={{ border: 'none' }}>
          <div className="modal-header border-0 pb-0">
            <h5 className="modal-title fw-bold">Project Management: {project.name}</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <div className="row">
              {/* Left Column: Basic Info */}
              <div className="col-lg-4 border-end">
                <h6 className="fw-bold mb-3">Project Details</h6>
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label small fw-bold">Project Name</label>
                    <input
                      type="text"
                      name="name"
                      className="form-control form-control-custom"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={!canEdit}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-bold">Description</label>
                    <textarea
                      name="description"
                      className="form-control form-control-custom"
                      rows="2"
                      value={formData.description}
                      onChange={handleChange}
                      disabled={!canEdit}
                    ></textarea>
                  </div>
                  <div className="row g-2">
                    <div className="col-6 mb-3">
                      <label className="form-label small fw-bold">Type</label>
                      <select
                        name="projectType"
                        className="form-control form-control-custom"
                        value={formData.projectType}
                        onChange={handleChange}
                        disabled={!canEdit}
                        required
                      >
                        <option value="PERMANENT">PERMANENT</option>
                        <option value="CONTRACTUAL">CONTRACTUAL</option>
                      </select>
                    </div>
                    <div className="col-6 mb-3">
                      <label className="form-label small fw-bold">Status</label>
                      <select
                        name="status"
                        className="form-control form-control-custom"
                        value={formData.status}
                        onChange={handleChange}
                        disabled={!canEdit}
                        required
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="INACTIVE">INACTIVE</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="ARCHIVED">ARCHIVED</option>
                      </select>
                    </div>
                  </div>
                  <div className="row g-2">
                    <div className="col-6 mb-3">
                      <label className="form-label small fw-bold">Start Date</label>
                      <input
                        type="date"
                        name="startDate"
                        className="form-control form-control-custom"
                        value={formData.startDate}
                        onChange={handleChange}
                        disabled={!canEdit}
                      />
                    </div>
                    <div className="col-6 mb-3">
                      <label className="form-label small fw-bold">End Date</label>
                      <input
                        type="date"
                        name="endDate"
                        className="form-control form-control-custom"
                        value={formData.endDate}
                        onChange={handleChange}
                        disabled={!canEdit}
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-bold">Total Revenue (₹)</label>
                    <input
                      type="number"
                      name="actualRevenue"
                      className="form-control form-control-custom"
                      value={formData.actualRevenue}
                      onChange={handleChange}
                      disabled={!canEdit}
                      required
                    />
                  </div>
                  {canEdit && (
                    <button type="submit" className="btn btn-primary w-100">
                      Update Basic Info
                    </button>
                  )}
                </form>

                {/* Financial Summary Snippet */}
                {!loadingFin && financials && (
                  <div className="mt-4 p-3 rounded" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <h6 className="fw-bold mb-2" style={{ fontSize: 13 }}>Financial Health</h6>
                    <div className="d-flex justify-content-between mb-1">
                      <span className="small text-muted">Cost:</span>
                      <span className="small fw-bold text-danger">₹{financials.totalExpense?.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="small text-muted">Profit:</span>
                      <span className={`small fw-bold ${financials.netProfit >= 0 ? 'text-success' : 'text-danger'}`}>
                        ₹{financials.netProfit?.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Assignments and Expenses */}
              <div className="col-lg-8">
                <div className="row h-100">
                  {/* Assignments Section */}
                  <div className="col-md-6 border-end">
                    <h6 className="fw-bold mb-3 d-flex justify-content-between">
                      Team Assignments
                      <span className="badge bg-primary rounded-pill">{financials?.assignments?.length || 0}</span>
                    </h6>
                    
                    {canEdit && (
                      <form onSubmit={handleAssign} className="mb-3 p-2 rounded" style={{ background: '#f1f5f9' }}>
                        <div className="mb-2">
                          <select 
                            className="form-select form-select-sm"
                            value={assignForm.employeeId}
                            onChange={e => setAssignForm({ ...assignForm, employeeId: e.target.value })}
                            required
                          >
                            <option value="">Select Employee</option>
                            {allEmployees.map(emp => (
                              <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>
                            ))}
                          </select>
                        </div>
                        <div className="d-flex gap-2">
                          <input 
                            type="number" 
                            className="form-control form-control-sm"
                            placeholder="Months"
                            value={assignForm.monthsWorked}
                            onChange={e => setAssignForm({ ...assignForm, monthsWorked: e.target.value })}
                            min="1"
                            required
                          />
                          <button type="submit" className="btn btn-success btn-sm px-3">Assign</button>
                        </div>
                      </form>
                    )}

                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                      {loadingFin ? <p className="small text-center py-3">Loading team...</p> : 
                       financials?.assignments?.length === 0 ? <p className="small text-muted text-center py-3">No one assigned yet.</p> : (
                        <div className="list-group list-group-flush">
                          {financials.assignments.map(a => (
                            <div key={a.id} className="list-group-item px-0 py-2 border-0 border-bottom">
                              <div className="d-flex justify-content-between align-items-center">
                                <div>
                                  <div className="fw-bold small">{a.employeeName}</div>
                                  <div className="text-muted" style={{ fontSize: 10 }}>{a.monthsWorked} months • Cost: ₹{a.totalExpense?.toLocaleString('en-IN')}</div>
                                </div>
                                {canEdit && (
                                  <button onClick={() => handleUnassign(a.employeeId)} className="btn btn-outline-danger btn-sm border-0" style={{ padding: '2px 5px' }}>
                                    ✕
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Project Expenses Section */}
                  <div className="col-md-6">
                    <h6 className="fw-bold mb-3 d-flex justify-content-between">
                      Project Expenses
                      <span className="badge bg-secondary rounded-pill">Monthly</span>
                    </h6>

                    {canEdit && (
                      <form onSubmit={handleAddExpense} className="mb-3 p-2 rounded" style={{ background: '#fdf2f2' }}>
                        <div className="mb-2">
                          <input 
                            type="text" 
                            className="form-control form-control-sm"
                            placeholder="Expense Description"
                            value={expenseForm.description}
                            onChange={e => setExpenseForm({ ...expenseForm, description: e.target.value })}
                            required
                          />
                        </div>
                        <div className="d-flex gap-2">
                          <input 
                            type="number" 
                            className="form-control form-control-sm"
                            placeholder="Amount ₹"
                            value={expenseForm.amount}
                            onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                            required
                          />
                          <input 
                            type="date" 
                            className="form-control form-control-sm"
                            value={expenseForm.expenseDate}
                            onChange={e => setExpenseForm({ ...expenseForm, expenseDate: e.target.value })}
                            required
                          />
                          <button type="submit" className="btn btn-danger btn-sm px-3">Add</button>
                        </div>
                      </form>
                    )}

                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                      {loadingFin ? <p className="small text-center py-3">Loading expenses...</p> : 
                       financials?.projectExpenses?.length === 0 ? <p className="small text-muted text-center py-3">No direct expenses logged.</p> : (
                        <div className="list-group list-group-flush">
                          {financials.projectExpenses.map(e => (
                            <div key={e.id} className="list-group-item px-0 py-2 border-0 border-bottom">
                              <div className="d-flex justify-content-between align-items-center">
                                <div>
                                  <div className="fw-bold small">{e.description}</div>
                                  <div className="text-muted" style={{ fontSize: 10 }}>{new Date(e.expenseDate).toLocaleDateString()} • ₹{e.amount?.toLocaleString('en-IN')}</div>
                                </div>
                                {canEdit && (
                                  <button onClick={() => handleDeleteExpense(e.id)} className="btn btn-outline-danger btn-sm border-0" style={{ padding: '2px 5px' }}>
                                    ✕
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-footer border-0">
            <button type="button" className="btn btn-secondary px-4" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    </div>
  )
}

const AgentDashboard = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [employees, setEmployees] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedProject, setSelectedProject] = useState(null)

  const fetchAll = useCallback(async () => {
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
  }, [user.companyId])

  useEffect(() => {
    if (user?.companyId) fetchAll()
  }, [user.companyId, fetchAll])

  const handleUpdateProject = async (id, data) => {
    try {
      // Clean up payload
      const payload = {
        ...data,
        actualRevenue: data.actualRevenue ? parseFloat(data.actualRevenue) : 0,
        startDate: data.startDate === '' ? null : data.startDate,
        endDate: data.endDate === '' ? null : data.endDate
      }
      
      await updateProject(id, payload)
      setSelectedProject(null)
      fetchAll()
    } catch (err) {
      console.error('Update failed details:', err.response?.data)
      const errorMsg = err.response?.data?.message || (err.response?.data?.errors ? Object.values(err.response.data.errors).join(', ') : 'Update failed')
      alert(errorMsg)
    }
  }

  const stats = [
    {
      label: 'Total Projects',
      value: projects.length,
      color: '#e0e7ff',
      textColor: '#4338ca',
      icon: '📁'
    },
    {
      label: 'Total Employees',
      value: employees.length,
      color: '#dcfce7',
      textColor: '#15803d',
      icon: '👥'
    },
    {
      label: 'Total Revenue',
      value: summary
        ? `₹${summary.totalRevenue
            ?.toLocaleString('en-IN')}`
        : '₹0',
      color: '#fef3c7',
      textColor: '#b45309',
      icon: '💰'
    },
    {
      label: 'Net Profit',
      value: summary
        ? `₹${summary.netProfit
            ?.toLocaleString('en-IN')}`
        : '₹0',
      color: summary?.profitStatus === 'PROFIT'
        ? '#dcfce7' : '#fee2e2',
      textColor: summary?.profitStatus === 'PROFIT'
        ? '#15803d' : '#b91c1c',
      icon: summary?.profitStatus === 'PROFIT'
        ? '📈' : '📉'
    }
  ]

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div className="main-content">
        <Navbar title={`Welcome back, ${user?.name}`} />
        
        {summary && (
          <div style={{
            background: 'var(--sidebar-bg)',
            borderRadius: 16,
            padding: '20px 28px',
            marginBottom: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: 'var(--card-shadow)'
          }}>
            <div>
              <div style={{
                fontSize: 12,
                color: '#94a3b8',
                textTransform: 'uppercase',
                fontWeight: 700,
                letterSpacing: '0.05em',
                marginBottom: 4
              }}>
                Company Overview
              </div>
              <div style={{
                fontSize: 22,
                fontWeight: 800,
                color: '#ffffff'
              }}>
                {summary.companyName}
              </div>
            </div>
            <div style={{
              background: summary.profitStatus === 'PROFIT' ? '#10b981' : '#ef4444',
              color: '#fff',
              padding: '8px 20px',
              borderRadius: 30,
              fontSize: 14,
              fontWeight: 700
            }}>
              {summary.profitStatus}
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" />
          </div>
        ) : (
          <>
            {/* Quick Access - Moved to Top */}
            <div className="row g-4 mb-5">
              <div className="col-md-12">
                <div className="card-custom mb-0">
                  <div className="card-custom-title mb-3">
                    Quick Access
                  </div>
                  <div className="d-flex flex-wrap gap-3">
                    <button onClick={() => navigate('/agent/projects')} className="btn btn-primary px-4 shadow-sm">
                      <span className="me-2">📁</span> Projects
                    </button>
                    <button onClick={() => navigate('/agent/employees')} className="btn btn-outline-primary px-4 shadow-sm bg-white">
                      <span className="me-2">👥</span> My Team
                    </button>
                    <button onClick={() => navigate('/agent/expenses')} className="btn btn-outline-secondary px-4 shadow-sm bg-white">
                      <span className="me-2">💸</span> Log Expense
                    </button>
                    <button onClick={() => navigate('/agent/assignments')} className="btn btn-outline-info px-4 shadow-sm bg-white border-info text-info">
                      <span className="me-2">🎯</span> Assignments
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="row g-4 mb-5">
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

            {/* Project List Section */}
            <div className="card-custom mb-5">
              <div className="card-custom-title">
                Project Portfolio
              </div>
              <div className="table-responsive">
                <table className="table table-custom w-100">
                  <thead>
                    <tr>
                      <th>Project & Description</th>
                      <th>Timeline</th>
                      <th>Type</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map(p => (
                      <tr 
                        key={p.id} 
                        onClick={() => setSelectedProject(p)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td>
                          <div className="fw-bold">{p.name}</div>
                          <div className="text-muted" style={{ fontSize: 11, maxWidth: 300 }}>
                            {p.description || 'No description provided'}
                          </div>
                          <div className="small text-muted mt-1" style={{ fontSize: 10 }}>
                            Team: {p.assignedEmployees?.length > 0 ? p.assignedEmployees.join(', ') : 'No employees assigned'}
                          </div>
                        </td>
                        <td style={{ fontSize: 11 }}>
                          {p.startDate ? new Date(p.startDate).toLocaleDateString() : '—'} 
                          <br />
                          to 
                          <br />
                          {p.endDate ? new Date(p.endDate).toLocaleDateString() : '—'}
                        </td>
                        <td>
                          <span className={p.projectType === 'PERMANENT' ? 'badge-permanent' : 'badge-contractual'}>
                            {p.projectType}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${p.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary'} bg-opacity-10 ${p.status === 'ACTIVE' ? 'text-success' : 'text-secondary'}`}
                                style={{ padding: '4px 10px', borderRadius: 20, fontSize: 11 }}>
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Monthly Performance Summary */}
            <div className="card-custom mb-5">
              <div className="card-custom-title">
                <span>Monthly Performance (Last 6 Months)</span>
                <button 
                  className="btn btn-sm btn-outline-primary px-3"
                  onClick={() => navigate('/agent/financials')}
                  style={{ fontSize: 13, fontWeight: 600 }}
                >
                  Details
                </button>
              </div>
              <div className="table-responsive">
                <table className="table table-custom w-100">
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Revenue</th>
                      <th>Expense</th>
                      <th>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary?.monthlyBreakdown?.map((m, i) => (
                      <tr key={i}>
                        <td><strong>{m.month}</strong></td>
                        <td>₹{m.revenue?.toLocaleString('en-IN')}</td>
                        <td>₹{m.expense?.toLocaleString('en-IN')}</td>
                        <td>
                          <span className={m.profit >= 0 ? 'badge-profit' : 'badge-loss'}>
                            {m.profit >= 0 ? 'PROFIT' : 'LOSS'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Live Insights - Quick Access was here, moved to top */}
            <div className="row g-4 mt-2">
              <div className="col-md-12">
                <div className="card-custom">
                  <div className="card-custom-title">
                    Live Insights
                  </div>
                  <div style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: '1.6' }}>
                    Your team of <strong>{employees.length}</strong> is currently delivering <strong>{projects.length}</strong> active projects.
                    <br />
                    Review your <strong>Assignments</strong> to optimize resource allocation and project profitability.
                  </div>
                  <button 
                    onClick={() => navigate('/agent/assignments')} 
                    className="btn btn-link p-0 mt-3 text-primary text-decoration-none fw-bold"
                  >
                    Manage Assignments →
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {selectedProject && (
          <ProjectEditModal 
            project={selectedProject} 
            isAdmin={user?.role === 'ADMIN'}
            isAgent={user?.role === 'AGENT'}
            allEmployees={employees}
            onClose={() => setSelectedProject(null)}
            onSave={handleUpdateProject}
          />
        )}
      </div>
    </div>
  )
}

export default AgentDashboard
