import { useState, useEffect } from 'react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import { createAgent } from '../../api/authApi'
import { getAllCompanies } from '../../api/companyApi'

const CreateAgent = () => {
  const [companies, setCompanies] = useState([])
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    companyId: ''
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    getAllCompanies()
      .then(res =>
        setCompanies(res.data.data || []))
      .catch(err => console.error(err))
  }, [])

  const handleChange = (e) => {
    setForm({ ...form,
              [e.target.name]: e.target.value })
    setError('')
    setSuccess('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.companyId) {
      setError('Please select a company')
      return
    }
    setLoading(true)
    try {
      const res = await createAgent(form)
      setSuccess(
        `Agent "${res.data.data.name}" created 
         successfully! 
         Email: ${res.data.data.email}`
      )
      setForm({
        name: '', email: '',
        password: '', companyId: ''
      })
    } catch (err) {
      setError(
        err.response?.data?.message
        || 'Failed to create agent'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div className="main-content">
        <Navbar title="Create Agent" />

        <div className="row">
          <div className="col-md-6">
            <div className="card-custom">
              <div className="card-custom-title">
                New Agent Account
              </div>
              <p style={{
                fontSize: 13,
                color: '#868e96',
                marginBottom: 20
              }}>
                Create a manager account for a company.
                The agent will log in with these
                credentials.
              </p>

              {error && (
                <div className="alert alert-danger
                                alert-custom mb-3">
                  {error}
                </div>
              )}
              {success && (
                <div className="alert alert-success
                                alert-custom mb-3">
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label"
                         style={{ fontSize: 13,
                                  fontWeight: 600 }}>
                    Full Name *
                  </label>
                  <input
                    name="name"
                    className="form-control
                               form-control-custom"
                    placeholder="e.g. Rajesh Mehta"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label"
                         style={{ fontSize: 13,
                                  fontWeight: 600 }}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    className="form-control
                               form-control-custom"
                    placeholder="e.g. rajesh@company.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label"
                         style={{ fontSize: 13,
                                  fontWeight: 600 }}>
                    Password *
                  </label>
                  <input
                    type="password"
                    name="password"
                    className="form-control
                               form-control-custom"
                    placeholder="Set a strong password"
                    value={form.password}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label"
                         style={{ fontSize: 13,
                                  fontWeight: 600 }}>
                    Assign to Company *
                  </label>
                  <select
                    name="companyId"
                    className="form-control
                               form-control-custom"
                    value={form.companyId}
                    onChange={handleChange}
                    required>
                    <option value="">
                      Select a company
                    </option>
                    {companies.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {companies.length === 0 && (
                    <small style={{
                      color: '#e67700',
                      fontSize: 12
                    }}>
                      No companies found. Create a
                      company first.
                    </small>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  style={{
                    borderRadius: 8, padding: '12px',
                    fontWeight: 600
                  }}
                  disabled={loading ||
                            companies.length === 0}>
                  {loading
                    ? 'Creating...'
                    : 'Create Agent'}
                </button>
              </form>
            </div>
          </div>

          {/* Info Panel */}
          <div className="col-md-6">
            <div className="card-custom">
              <div className="card-custom-title">
                What happens after creation?
              </div>
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 16
              }}>
                {[
                  {
                    step: '1',
                    title: 'Agent gets credentials',
                    desc: 'Share the email and password with the agent directly.'
                  },
                  {
                    step: '2',
                    title: 'Agent logs in',
                    desc: 'Agent logs in and is automatically scoped to their company only.'
                  },
                  {
                    step: '3',
                    title: 'Agent manages operations',
                    desc: 'Agent can add employees, create projects, assign team members.'
                  },
                  {
                    step: '4',
                    title: 'Both can view financials',
                    desc: 'Admin and agent can both track project revenue, expenses, and profit.'
                  }
                ].map((item, i) => (
                  <div key={i} style={{
                    display: 'flex', gap: 14,
                    alignItems: 'flex-start'
                  }}>
                    <div style={{
                      width: 28, height: 28,
                      borderRadius: '50%',
                      background: '#e7f5ff',
                      color: '#1971c2',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 13, fontWeight: 700,
                      flexShrink: 0
                    }}>
                      {item.step}
                    </div>
                    <div>
                      <div style={{
                        fontSize: 14, fontWeight: 600,
                        color: '#1e2a3a',
                        marginBottom: 2
                      }}>
                        {item.title}
                      </div>
                      <div style={{
                        fontSize: 13,
                        color: '#868e96'
                      }}>
                        {item.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreateAgent