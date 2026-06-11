import { useState, useEffect, useCallback } from 'react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import { getMyProjects } from '../../api/projectApi'
import { getMyEmployees } from '../../api/employeeApi'
import {
  assignEmployee,
  unassignEmployee,
  getProjectFinancials
} from '../../api/assignmentApi'

const Assignments = () => {
  const [projects, setProjects] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    projectId: '',
    employeeId: '',
    monthsWorked: ''
  })
  const [currentAssignments, setCurrentAssignments] = useState([])
  const [loadingAssignments, setLoadingAssignments] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] =
    useState(false)

  const fetchProjectData = useCallback(async (projectId) => {
    if (!projectId) {
      setCurrentAssignments([])
      return
    }
    setLoadingAssignments(true)
    try {
      const res = await getProjectFinancials(projectId)
      setCurrentAssignments(res.data.data.assignments || [])
    } catch (err) {
      console.error('Failed to fetch project assignments:', err)
    } finally {
      setLoadingAssignments(false)
    }
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projRes, empRes] =
          await Promise.all([
            getMyProjects(),
            getMyEmployees()
          ])
        setProjects(projRes.data.data || [])
        setEmployees(empRes.data.data || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  useEffect(() => {
    fetchProjectData(form.projectId)
  }, [form.projectId, fetchProjectData])

  const handleChange = (e) => {
    setForm({ ...form,
              [e.target.name]: e.target.value })
    setError('')
    setResult(null)
  }

  const handleAssign = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setResult(null)
    setError('')
    try {
      const res = await assignEmployee(
        form.projectId,
        {
          employeeId: form.employeeId,
          monthsWorked: parseInt(form.monthsWorked)
        }
      )
      setResult(res.data.data)
      setForm({
        ...form,
        employeeId: '',
        monthsWorked: ''
      })
      fetchProjectData(form.projectId)
    } catch (err) {
      setError(
        err.response?.data?.message
        || 'Assignment failed'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleUnassign = async (empId) => {
    if (!window.confirm('Are you sure you want to unassign this employee?')) return
    try {
      await unassignEmployee(form.projectId, empId)
      fetchProjectData(form.projectId)
    } catch (err) {
      alert(err.response?.data?.message || 'Unassign failed')
    }
  }

  const selectedEmployee = employees.find(
    e => e.id === form.employeeId)
  const estimatedCost = selectedEmployee
    && form.monthsWorked
    ? selectedEmployee.monthlySalary
      * parseInt(form.monthsWorked)
    : null

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div className="main-content">
        <Navbar title="Assign Employees" />

        <div className="row g-4">
          <div className="col-lg-7">
            <div className="card-custom">
              <div className="card-custom-title">
                Deploy Employee to Project
              </div>
              <p style={{
                fontSize: 13,
                color: '#868e96',
                marginBottom: 20
              }}>
                Select a project, choose an employee,
                and enter how many months they will
                work. Cost is calculated automatically.
              </p>

              {loading ? (
                <div className="text-center py-4">
                  <div className="spinner-border
                                  text-primary" />
                </div>
              ) : (
                <form onSubmit={handleAssign}>
                  {error && (
                    <div className="alert
                                    alert-danger
                                    alert-custom
                                    mb-3">
                      {error}
                    </div>
                  )}

                  {result && (
                    <div className="alert
                                    alert-success
                                    alert-custom
                                    mb-3">
                      Employee assigned! Cost: ₹
                      {result.totalExpense
                          ?.toLocaleString('en-IN')}
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label"
                      style={{ fontSize: 13,
                               fontWeight: 600 }}>
                      Select Project *
                    </label>
                    <select
                      name="projectId"
                      className="form-control
                                 form-control-custom"
                      value={form.projectId}
                      onChange={handleChange}
                      required>
                      <option value="">
                        Choose a project
                      </option>
                      {projects.map(p => (
                        <option key={p.id}
                                value={p.id}>
                          {p.name} — ₹
                          {p.actualRevenue
                              ?.toLocaleString(
                                'en-IN')}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label"
                      style={{ fontSize: 13,
                               fontWeight: 600 }}>
                      Select Employee *
                    </label>
                    <select
                      name="employeeId"
                      className="form-control
                                 form-control-custom"
                      value={form.employeeId}
                      onChange={handleChange}
                      required>
                      <option value="">
                        Choose an employee
                      </option>
                      {employees.map(e => (
                        <option key={e.id}
                                value={e.id}>
                          {e.name} — {e.role}
                          (₹{e.monthlySalary
                               ?.toLocaleString(
                                 'en-IN')}/mo)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="form-label"
                      style={{ fontSize: 13,
                               fontWeight: 600 }}>
                      Months to Work *
                    </label>
                    <input
                      name="monthsWorked"
                      type="number"
                      min="1"
                      className="form-control
                                 form-control-custom"
                      placeholder="e.g. 3"
                      value={form.monthsWorked}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-100"
                    style={{
                      borderRadius: 8,
                      padding: 12,
                      fontWeight: 600
                    }}
                    disabled={submitting}>
                    {submitting
                      ? 'Assigning...'
                      : 'Assign Employee'}
                  </button>
                </form>
              )}
            </div>

            {/* Current Team Section */}
            {form.projectId && (
              <div className="card-custom mt-4">
                <div className="card-custom-title">
                  Current Project Team
                </div>
                {loadingAssignments ? (
                  <p className="text-center py-3 small">Loading team...</p>
                ) : currentAssignments.length === 0 ? (
                  <p className="text-center py-3 text-muted small">No employees assigned to this project yet.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-custom mb-0">
                      <thead>
                        <tr>
                          <th>Employee</th>
                          <th>Duration</th>
                          <th>Total Cost</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentAssignments.map(a => (
                          <tr key={a.id}>
                            <td>
                              <div className="fw-bold" style={{ fontSize: 13 }}>{a.employeeName}</div>
                              <div className="text-muted" style={{ fontSize: 11 }}>{a.monthlySalary?.toLocaleString('en-IN')}/mo</div>
                            </td>
                            <td style={{ fontSize: 13 }}>{a.monthsWorked} months</td>
                            <td style={{ fontSize: 13, fontWeight: 600 }}>₹{a.totalExpense?.toLocaleString('en-IN')}</td>
                            <td className="text-end">
                              <button 
                                onClick={() => handleUnassign(a.employeeId)}
                                className="btn btn-sm btn-outline-danger border-0"
                              >
                                ✕
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cost Preview Panel */}
          <div className="col-lg-5">
            <div className="card-custom sticky-top" style={{ top: 20 }}>
              <div className="card-custom-title">
                Cost Preview
              </div>
              {estimatedCost ? (
                <div>
                  <div style={{
                    background: '#f8f9fa',
                    borderRadius: 10,
                    padding: '20px',
                    marginBottom: 16,
                    textAlign: 'center'
                  }}>
                    <div style={{
                      fontSize: 12,
                      color: '#868e96',
                      marginBottom: 4
                    }}>
                      Estimated Total Cost
                    </div>
                    <div style={{
                      fontSize: 32,
                      fontWeight: 700,
                      color: '#1e2a3a'
                    }}>
                      ₹{estimatedCost
                          ?.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <table className="table
                                    table-custom
                                    w-100">
                    <tbody>
                      <tr>
                        <td style={{ fontSize: 13 }}>
                          Employee
                        </td>
                        <td style={{
                          fontWeight: 600,
                          fontSize: 13
                        }}>
                          {selectedEmployee?.name}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ fontSize: 13 }}>
                          Monthly Salary
                        </td>
                        <td style={{
                          fontWeight: 600,
                          fontSize: 13
                        }}>
                          ₹{selectedEmployee
                              ?.monthlySalary
                              ?.toLocaleString(
                                'en-IN')}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ fontSize: 13 }}>
                          Months
                        </td>
                        <td style={{
                          fontWeight: 600,
                          fontSize: 13
                        }}>
                          {form.monthsWorked}
                        </td>
                      </tr>
                      <tr>
                        <td style={{
                          fontSize: 13,
                          fontWeight: 600
                        }}>
                          Total
                        </td>
                        <td style={{
                          fontWeight: 700,
                          fontSize: 14,
                          color: '#c92a2a'
                        }}>
                          ₹{estimatedCost
                              ?.toLocaleString(
                                'en-IN')}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  <p>Select an employee and enter
                     months to see cost preview.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Assignments