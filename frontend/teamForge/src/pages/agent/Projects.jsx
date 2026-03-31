import { useState, useEffect } from 'react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import {
  getMyProjects,
  createProject,
  getProjectFinancials
} from '../../api/projectApi'

const Projects = () => {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    name: '',
    projectType: 'CONTRACTUAL',
    actualRevenue: ''
  })
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] =
    useState(false)
  const [selectedProject, setSelectedProject] =
    useState(null)
  const [financials, setFinancials] = useState(null)
  const [finLoading, setFinLoading] = useState(false)

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const res = await getMyProjects()
      setProjects(res.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setForm({ ...form,
              [e.target.name]: e.target.value })
    setFormError('')
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setFormLoading(true)
    try {
      await createProject({
        ...form,
        actualRevenue: parseFloat(
          form.actualRevenue)
      })
      setForm({
        name: '',
        projectType: 'CONTRACTUAL',
        actualRevenue: ''
      })
      setShowForm(false)
      fetchProjects()
    } catch (err) {
      setFormError(
        err.response?.data?.message
        || 'Failed to create project'
      )
    } finally {
      setFormLoading(false)
    }
  }

  const handleViewFinancials = async (project) => {
    setSelectedProject(project)
    setFinancials(null)
    setFinLoading(true)
    try {
      const res = await getProjectFinancials(
        project.id)
      setFinancials(res.data.data)
    } catch (err) {
      console.error(err)
    } finally {
      setFinLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div className="main-content">
        <Navbar title="Projects" />

        <div className="card-custom">
          <div className="d-flex
                          justify-content-between
                          align-items-center
                          card-custom-title">
            All Projects
            <button
              className="btn btn-primary btn-sm"
              onClick={() =>
                setShowForm(!showForm)}>
              {showForm ? 'Cancel'
                        : '+ New Project'}
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleCreate}
                  className="mb-4 p-3"
                  style={{
                    background: '#f8f9fa',
                    borderRadius: 10
                  }}>
              {formError && (
                <div className="alert alert-danger
                                alert-custom mb-3">
                  {formError}
                </div>
              )}
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label"
                    style={{ fontSize: 13,
                             fontWeight: 600 }}>
                    Project Name *
                  </label>
                  <input
                    name="name"
                    className="form-control
                               form-control-custom"
                    placeholder="e.g. E-Commerce Portal"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label"
                    style={{ fontSize: 13,
                             fontWeight: 600 }}>
                    Project Type *
                  </label>
                  <select
                    name="projectType"
                    className="form-control
                               form-control-custom"
                    value={form.projectType}
                    onChange={handleChange}>
                    <option value="CONTRACTUAL">
                      Contractual
                    </option>
                    <option value="PERMANENT">
                      Permanent
                    </option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label"
                    style={{ fontSize: 13,
                             fontWeight: 600 }}>
                    Revenue (₹) *
                  </label>
                  <input
                    name="actualRevenue"
                    type="number"
                    className="form-control
                               form-control-custom"
                    placeholder="e.g. 1200000"
                    value={form.actualRevenue}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-2
                                d-flex
                                align-items-end">
                  <button
                    type="submit"
                    className="btn btn-success w-100"
                    disabled={formLoading}>
                    {formLoading
                      ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border
                              text-primary" />
            </div>
          ) : projects.length === 0 ? (
            <div className="empty-state">
              <p>No projects yet.
                 Create one above.</p>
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
                  <th>Action</th>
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
                    <td>
                      <button
                        className="btn
                          btn-outline-primary
                          btn-sm"
                        onClick={() =>
                          handleViewFinancials(p)}>
                        Financials
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Project Financials Panel */}
        {selectedProject && (
          <div className="card-custom">
            <div className="card-custom-title">
              Financials — {selectedProject.name}
            </div>

            {finLoading ? (
              <div className="text-center py-4">
                <div className="spinner-border
                                text-primary" />
              </div>
            ) : financials ? (
              <>
                <div className="row g-3 mb-4">
                  <div className="col-md-4">
                    <div className="financial-card
                                    revenue">
                      <div className="label">
                        Revenue
                      </div>
                      <div className="amount">
                        ₹{financials.actualRevenue
                            ?.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="financial-card
                                    expense">
                      <div className="label">
                        Total Expense
                      </div>
                      <div className="amount">
                        ₹{financials.totalExpense
                            ?.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="financial-card
                                    profit">
                      <div className="label">
                        Net Profit
                      </div>
                      <div className="amount">
                        ₹{financials.netProfit
                            ?.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card-custom-title">
                  Team on this Project
                </div>
                {financials.assignments?.length
                  === 0 ? (
                  <div className="empty-state">
                    <p>No employees assigned yet.</p>
                  </div>
                ) : (
                  <table className="table
                                    table-custom
                                    w-100">
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Salary/Month</th>
                        <th>Months Worked</th>
                        <th>Total Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {financials.assignments
                        ?.map((a, i) => (
                        <tr key={i}>
                          <td>
                            <strong>
                              {a.employeeName}
                            </strong>
                          </td>
                          <td>
                            ₹{a.monthlySalary
                                ?.toLocaleString(
                                  'en-IN')}
                          </td>
                          <td>
                            {a.monthsWorked} months
                          </td>
                          <td>
                            <strong>
                              ₹{a.totalExpense
                                  ?.toLocaleString(
                                    'en-IN')}
                            </strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            ) : (
              <div className="empty-state">
                <p>No financial data yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Projects