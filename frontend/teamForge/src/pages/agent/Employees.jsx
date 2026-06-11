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
    name: '',
    email: '',
    phoneNumber: '',
    role: '',
    department: '',
    joiningDate: new Date().toISOString().split('T')[0],
    monthlySalary: '',
    address: ''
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
    const salary = parseFloat(form.monthlySalary)
    try {
      await addEmployee({
        ...form,
        monthlySalary: isNaN(salary) ? 0 : salary
      })
      setForm({
        name: '',
        email: '',
        phoneNumber: '',
        role: '',
        department: '',
        joiningDate: new Date().toISOString().split('T')[0],
        monthlySalary: '',
        address: ''
      })
      setShowForm(false)
      fetchEmployees()
    } catch (err) {
      console.error('Failed to add employee:', err)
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
                  className="mb-4 p-4"
                  style={{
                    background: '#f8f9fa',
                    borderRadius: 16,
                    border: '1px solid var(--border-color)'
                  }}>
              {formError && (
                <div className="alert alert-danger
                                alert-custom mb-3">
                  {formError}
                </div>
              )}
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label small fw-bold">Full Name *</label>
                  <input
                    name="name"
                    className="form-control form-control-custom"
                    placeholder="Sara Khan"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-bold">Email Address *</label>
                  <input
                    name="email"
                    type="email"
                    className="form-control form-control-custom"
                    placeholder="sara@company.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-bold">Phone Number</label>
                  <input
                    name="phoneNumber"
                    className="form-control form-control-custom"
                    placeholder="+91 9876543210"
                    value={form.phoneNumber}
                    onChange={handleChange}
                  />
                </div>
                
                <div className="col-md-3">
                  <label className="form-label small fw-bold">Role / Designation *</label>
                  <input
                    name="role"
                    className="form-control form-control-custom"
                    placeholder="Software Engineer"
                    value={form.role}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold">Department</label>
                  <input
                    name="department"
                    className="form-control form-control-custom"
                    placeholder="Engineering"
                    value={form.department}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold">Joining Date</label>
                  <input
                    name="joiningDate"
                    type="date"
                    className="form-control form-control-custom"
                    value={form.joiningDate}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold">Monthly Salary (₹) *</label>
                  <input
                    name="monthlySalary"
                    type="number"
                    className="form-control form-control-custom"
                    placeholder="85000"
                    value={form.monthlySalary}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-12">
                  <label className="form-label small fw-bold">Home Address</label>
                  <textarea
                    name="address"
                    className="form-control form-control-custom"
                    placeholder="Full postal address..."
                    rows="2"
                    value={form.address}
                    onChange={handleChange}
                  ></textarea>
                </div>
                <div className="col-md-12 text-end">
                  <button
                    type="submit"
                    className="btn btn-primary px-5"
                    disabled={formLoading}>
                    {formLoading ? 'Adding...' : 'Add Employee'}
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
            <div className="table-responsive">
              <table className="table table-custom w-100">
                <thead>
                  <tr>
                    <th>Employee Details</th>
                    <th>Contact Info</th>
                    <th>Department & Role</th>
                    <th>Salary</th>
                    <th>Joining Date</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((e) => (
                    <tr key={e.id}>
                      <td>
                        <div className="fw-bold">{e.name}</div>
                        <div className="small text-muted" style={{ fontSize: 11 }}>ID: {e.id.substring(0,8)}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: 13 }}>{e.email}</div>
                        <div className="text-muted" style={{ fontSize: 11 }}>{e.phoneNumber || 'N/A'}</div>
                      </td>
                      <td>
                        <div className="fw-bold" style={{ fontSize: 13 }}>{e.role}</div>
                        <div className="text-muted" style={{ fontSize: 11 }}>{e.department || 'N/A'}</div>
                      </td>
                      <td>
                        <div className="fw-bold">₹{e.monthlySalary?.toLocaleString('en-IN')}</div>
                        <div className="text-muted" style={{ fontSize: 10 }}>per month</div>
                      </td>
                      <td>
                        <div style={{ fontSize: 13 }}>
                          {e.joiningDate ? new Date(e.joiningDate).toLocaleDateString() : '—'}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Employees