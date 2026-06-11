import { useState, useEffect, useCallback } from 'react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import { getAllCompanies } from '../../api/companyApi'
import { getAllProjects, updateProject, getProjectFinancials } from '../../api/projectApi'
import { getAllOnboardingRequests } from '../../api/onboardingApi'
import { getAllEmployees } from '../../api/employeeApi'
import { assignEmployee, unassignEmployee } from '../../api/assignmentApi'
import { addProjectExpense, deleteProjectExpense } from '../../api/projectExpenseApi'

const ProjectEditModal = ({ project, onClose, onSave, allEmployees }) => {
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

  return (
    <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1050, overflowY: 'auto' }}>
      <div className="modal-dialog modal-xl">
        <div className="modal-content card-custom" style={{ border: 'none' }}>
          <div className="modal-header border-0 pb-0">
            <h5 className="modal-title fw-bold">Edit Project: {project.name}</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <div className="row">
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
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary w-100">
                    Update Basic Info
                  </button>
                </form>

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

              <div className="col-lg-8">
                <div className="row h-100">
                  <div className="col-md-6 border-end">
                    <h6 className="fw-bold mb-3 d-flex justify-content-between">
                      Team Assignments
                      <span className="badge bg-primary rounded-pill">{financials?.assignments?.length || 0}</span>
                    </h6>
                    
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
                                <button onClick={() => handleUnassign(a.employeeId)} className="btn btn-outline-danger btn-sm border-0" style={{ padding: '2px 5px' }}>
                                  ✕
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <h6 className="fw-bold mb-3 d-flex justify-content-between">
                      Project Expenses
                      <span className="badge bg-secondary rounded-pill">Monthly</span>
                    </h6>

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
                                <button onClick={() => handleDeleteExpense(e.id)} className="btn btn-outline-danger btn-sm border-0" style={{ padding: '2px 5px' }}>
                                  ✕
                                </button>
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

const AdminDashboard = () => {
  const [companies, setCompanies] = useState([])
  const [projects, setProjects] = useState([])
  const [employees, setEmployees] = useState([])
  const [onboardingRequests, setOnboardingRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedProject, setSelectedProject] = useState(null)

  const fetchData = async () => {
    try {
      const [compRes, projRes, onboardRes, empRes] = await Promise.all([
        getAllCompanies(),
        getAllProjects(),
        getAllOnboardingRequests(),
        getAllEmployees()
      ])
      setCompanies(compRes.data.data || [])
      setProjects(projRes.data.data || [])
      setOnboardingRequests((onboardRes.data.data || []).filter(r => r.status === 'PENDING'))
      setEmployees(empRes.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleUpdateProject = async (id, data) => {
    try {
      await updateProject(id, data)
      setSelectedProject(null)
      fetchData()
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed')
    }
  }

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

            {/* Pending Agent Requests */}
            <div className="card-custom">
              <div className="card-custom-title">
                Pending Agent Requests
                <button 
                  className="btn btn-sm btn-link text-primary text-decoration-none"
                  onClick={() => window.location.href = '/admin/agent-requests'}
                >
                  View All →
                </button>
              </div>
              {onboardingRequests.length === 0 ? (
                <div className="empty-state">
                  <p>No pending onboarding requests.</p>
                </div>
              ) : (
                <table className="table table-custom w-100">
                  <thead>
                    <tr>
                      <th>Requester</th>
                      <th>Company</th>
                      <th>Email</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {onboardingRequests.map(req => (
                      <tr key={req.id}>
                        <td><strong>{req.requesterName}</strong></td>
                        <td>{req.companyName}</td>
                        <td>{req.contactEmail}</td>
                        <td><span className="badge-permanent">{req.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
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
                          <div><strong>{p.name}</strong></div>
                          <div className="text-muted" style={{ fontSize: 11, maxWidth: 300 }}>
                            {p.description || 'No description provided'}
                          </div>
                          <div className="small text-muted mt-1" style={{ fontSize: 10 }}>
                            Team: {p.assignedEmployees?.length > 0 ? p.assignedEmployees.join(', ') : 'None'}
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
                          <span className={
                            p.projectType === 'PERMANENT'
                              ? 'badge-permanent'
                              : 'badge-contractual'
                          }>
                            {p.projectType}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${p.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary'} bg-opacity-10 ${p.status === 'ACTIVE' ? 'text-success' : 'text-secondary'}`}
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

        {selectedProject && (
          <ProjectEditModal 
            project={selectedProject} 
            allEmployees={employees}
            onClose={() => setSelectedProject(null)}
            onSave={handleUpdateProject}
          />
        )}
      </div>
    </div>
  )
}

export default AdminDashboard