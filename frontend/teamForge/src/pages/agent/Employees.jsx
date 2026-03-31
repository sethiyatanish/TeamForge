import { useState, useEffect } from 'react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import {
  addEmployee,
  getMyEmployees
} from '../../api/employeeApi'

const Employees = () => {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    name: '', role: '', monthlySalary: ''
  })
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] =
    useState(false)

  useEffect(() => {
    fetchEmployees()
  }, [])

  const fetchEmployees = async () => {
    try {
      const res = await getMyEmployees()
      setEmployees(res.data.data || [])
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

  const handleAdd = async (e) => {
    e.preventDefault()
    setFormLoading(true)
    try {
      await addEmployee({
        ...form,
        monthlySalary: parseFloat(
          form.monthlySalary)
      })
      setForm({ name: '', role: '',
                monthlySalary: '' })
      setShowForm(false)
      fetchEmployees()
    } catch (err) {
      setFormError(
        err.response?.data?.message
        || 'Failed to add employee'
      )
    } finally {
      setFormLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div className="main-content">
        <Navbar title="Employees" />

        <div className="card-custom">
          <div className="d-flex
                          justify-content-between
                          align-items-center
                          card-custom-title">
            Team Members
            <button
              className="btn btn-primary btn-sm"
              onClick={() =>
                setShowForm(!showForm)}>
              {showForm ? 'Cancel'
                        : '+ Add Employee'}
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleAdd}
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
                    Full Name *
                  </label>
                  <input
                    name="name"
                    className="form-control
                               form-control-custom"
                    placeholder="e.g. Sara Khan"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label"
                    style={{ fontSize: 13,
                             fontWeight: 600 }}>
                    Role / Designation *
                  </label>
                  <input
                    name="role"
                    className="form-control
                               form-control-custom"
                    placeholder="e.g. Developer"
                    value={form.role}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label"
                    style={{ fontSize: 13,
                             fontWeight: 600 }}>
                    Monthly Salary (₹) *
                  </label>
                  <input
                    name="monthlySalary"
                    type="number"
                    className="form-control
                               form-control-custom"
                    placeholder="e.g. 85000"
                    value={form.monthlySalary}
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
                    {formLoading ? 'Adding...'
                                 : 'Add'}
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
          ) : employees.length === 0 ? (
            <div className="empty-state">
              <p>No employees yet.
                 Add your first team member.</p>
            </div>
          ) : (
            <table className="table
                              table-custom w-100">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Monthly Salary</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((e, i) => (
                  <tr key={e.id}>
                    <td style={{
                      color: '#adb5bd',
                      fontSize: 12
                    }}>
                      {i + 1}
                    </td>
                    <td>
                      <strong>{e.name}</strong>
                    </td>
                    <td>
                      <span style={{
                        background: '#f8f9fa',
                        padding: '3px 10px',
                        borderRadius: 20,
                        fontSize: 12
                      }}>
                        {e.role}
                      </span>
                    </td>
                    <td>
                      <strong>
                        ₹{e.monthlySalary
                            ?.toLocaleString(
                              'en-IN')}
                      </strong>
                      <span style={{
                        fontSize: 11,
                        color: '#adb5bd',
                        marginLeft: 4
                      }}>
                        /month
                      </span>
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {e.createdAt
                        ? new Date(e.createdAt)
                            .toLocaleDateString()
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

export default Employees