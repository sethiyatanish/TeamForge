import { useState, useEffect } from 'react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import {
  getAllCompanies,
  createCompany,
  getCompanyFinancialSummary
} from '../../api/companyApi'

const Companies = () => {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    name: '', industry: ''
  })
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] = useState(false)
  const [summary, setSummary] = useState(null)
  const [summaryLoading, setSummaryLoading] =
    useState(false)
  const [selectedCompany, setSelectedCompany] =
    useState(null)

  useEffect(() => {
    fetchCompanies()
  }, [])

  const fetchCompanies = async () => {
    try {
      const res = await getAllCompanies()
      setCompanies(res.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setFormError('')
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setFormLoading(true)
    try {
      await createCompany(form)
      setForm({ name: '', industry: '' })
      setShowForm(false)
      fetchCompanies()
    } catch (err) {
      setFormError(
        err.response?.data?.message
        || 'Failed to create company'
      )
    } finally {
      setFormLoading(false)
    }
  }

  const handleViewSummary = async (company) => {
    setSelectedCompany(company)
    setSummaryLoading(true)
    setSummary(null)
    try {
      const res = await getCompanyFinancialSummary(
        company.id
      )
      setSummary(res.data.data)
    } catch (err) {
      console.error(err)
    } finally {
      setSummaryLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div className="main-content">
        <Navbar title="Companies" />

        {/* Create Company Form */}
        <div className="card-custom">
          <div className="d-flex justify-content-between
                          align-items-center
                          card-custom-title">
            All Companies
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ New Company'}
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
                <div className="col-md-5">
                  <label className="form-label"
                         style={{ fontSize: 13,
                                  fontWeight: 600 }}>
                    Company Name *
                  </label>
                  <input
                    name="name"
                    className="form-control
                               form-control-custom"
                    placeholder="e.g. TechSoft Solutions"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-5">
                  <label className="form-label"
                         style={{ fontSize: 13,
                                  fontWeight: 600 }}>
                    Industry
                  </label>
                  <input
                    name="industry"
                    className="form-control
                               form-control-custom"
                    placeholder="e.g. IT Services"
                    value={form.industry}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-2 d-flex
                                align-items-end">
                  <button
                    type="submit"
                    className="btn btn-success w-100"
                    disabled={formLoading}>
                    {formLoading ? 'Saving...' : 'Save'}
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
          ) : companies.length === 0 ? (
            <div className="empty-state">
              <p>No companies yet. Create one above.</p>
            </div>
          ) : (
            <table className="table table-custom w-100">
              <thead>
                <tr>
                  <th>Company Name</th>
                  <th>Industry</th>
                  <th>Created At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {companies.map(c => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.industry || '—'}</td>
                    <td>
                      {c.createdAt
                        ? new Date(c.createdAt)
                            .toLocaleDateString()
                        : '—'}
                    </td>
                    <td>
                      <button
                        className="btn btn-outline-primary
                                   btn-sm"
                        onClick={() =>
                          handleViewSummary(c)}>
                        View Summary
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Financial Summary Panel */}
        {selectedCompany && (
          <div className="card-custom">
            <div className="card-custom-title">
              Financial Summary —{' '}
              {selectedCompany.name}
            </div>

            {summaryLoading ? (
              <div className="text-center py-4">
                <div className="spinner-border
                                text-primary" />
              </div>
            ) : summary ? (
              <>
                {/* Numbers */}
                <div className="row g-3 mb-4">
                  <div className="col-md-3">
                    <div className="financial-card
                                    revenue">
                      <div className="label">
                        Total Revenue
                      </div>
                      <div className="amount">
                        ₹{summary.totalRevenue
                            ?.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="financial-card
                                    expense">
                      <div className="label">
                        Total Expense
                      </div>
                      <div className="amount">
                        ₹{summary.totalExpense
                            ?.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="financial-card
                                    profit">
                      <div className="label">
                        Net Profit
                      </div>
                      <div className="amount">
                        ₹{summary.netProfit
                            ?.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="financial-card"
                         style={{
                           borderTop: '4px solid #adb5bd'
                         }}>
                      <div className="label">
                        Status
                      </div>
                      <div className="amount"
                           style={{ fontSize: 20 }}>
                        <span className={
                          summary.profitStatus
                            === 'PROFIT'
                            ? 'badge-profit'
                            : 'badge-loss'
                        }>
                          {summary.profitStatus}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Counts */}
                <div className="row g-3 mb-4">
                  <div className="col-md-3">
                    <div style={{
                      background: '#f8f9fa',
                      borderRadius: 10,
                      padding: '16px 20px',
                      textAlign: 'center'
                    }}>
                      <div style={{
                        fontSize: 24,
                        fontWeight: 700
                      }}>
                        {summary.totalProjects}
                      </div>
                      <div style={{
                        fontSize: 12,
                        color: '#868e96'
                      }}>
                        Total Projects
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div style={{
                      background: '#f8f9fa',
                      borderRadius: 10,
                      padding: '16px 20px',
                      textAlign: 'center'
                    }}>
                      <div style={{
                        fontSize: 24,
                        fontWeight: 700
                      }}>
                        {summary.totalEmployees}
                      </div>
                      <div style={{
                        fontSize: 12,
                        color: '#868e96'
                      }}>
                        Total Employees
                      </div>
                    </div>
                  </div>
                </div>

                {/* Breakdown by project type */}
                <div className="card-custom-title"
                     style={{ marginTop: 8 }}>
                  Revenue by Project Type
                </div>
                <table className="table
                                  table-custom w-100">
                  <thead>
                    <tr>
                      <th>Project Type</th>
                      <th>No. of Projects</th>
                      <th>Total Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.revenueByProjectType
                      ?.map((t, i) => (
                      <tr key={i}>
                        <td>
                          <span className={
                            t.projectType === 'PERMANENT'
                              ? 'badge-permanent'
                              : 'badge-contractual'
                          }>
                            {t.projectType}
                          </span>
                        </td>
                        <td>{t.projectCount}</td>
                        <td>
                          ₹{t.totalRevenue
                              ?.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : (
              <div className="empty-state">
                <p>No financial data available yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Companies