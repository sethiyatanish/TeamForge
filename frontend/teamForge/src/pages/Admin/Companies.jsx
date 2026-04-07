import { useState, useEffect } from 'react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import {
  getAllCompanies,
  createCompany,
  getCompanyFinancialSummary
} from '../../api/companyApi'
import {
  getCompanyExpenses
} from '../../api/expenseApi'

const CATEGORY_LABELS = {
  ELECTRICITY: 'Electricity',
  RENT: 'Office Rent',
  INTERNET: 'Internet',
  LAPTOP_RENT: 'Laptop Rent',
  EVENT: 'Event',
  MISCELLANEOUS: 'Misc'
}

const InfraExpenses = ({ companyId }) => {
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!companyId) return

    getCompanyExpenses(companyId)
      .then(res =>
        setExpenses(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [companyId])

  const total = expenses.reduce(
    (sum, e) => sum + (e.amount || 0), 0)

  if (loading) return (
    <div className="text-center py-3">
      <div className="spinner-border spinner-border-sm text-primary" />
    </div>
  )

  if (expenses.length === 0) return (
    <div className="empty-state">
      <p>No infrastructure expenses added yet.</p>
    </div>
  )

  return (
    <>
      <div style={{
        fontSize: 13,
        color: '#c92a2a',
        fontWeight: 600,
        marginBottom: 10
      }}>
        Total Infrastructure Cost:
        ₹{total.toLocaleString('en-IN')}
      </div>

      <table className="table table-custom w-100">
        <thead>
          <tr>
            <th>Category</th>
            <th>Description</th>
            <th>Amount</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map(e => (
            <tr key={e.id}>
              <td>
                <span className="badge-permanent">
                  {CATEGORY_LABELS[e.category]}
                </span>
              </td>
              <td>{e.description}</td>
              <td>
                ₹{e.amount?.toLocaleString('en-IN')}
              </td>
              <td style={{ fontSize: 12 }}>
                {e.expenseDate}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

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
          <div className="d-flex justify-content-between align-items-center card-custom-title">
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
                <div className="alert alert-danger alert-custom mb-3">
                  {formError}
                </div>
              )}
              <div className="row g-3">
                <div className="col-md-5">
                  <input
                    name="name"
                    className="form-control form-control-custom"
                    placeholder="Company Name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-5">
                  <input
                    name="industry"
                    className="form-control form-control-custom"
                    placeholder="Industry"
                    value={form.industry}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-2 d-flex align-items-end">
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
              <div className="spinner-border text-primary" />
            </div>
          ) : (
            <table className="table table-custom w-100">
              <tbody>
                {companies.map(c => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>
                      <button
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => handleViewSummary(c)}>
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
              Financial Summary — {selectedCompany.name}
            </div>

            {summary && (
              <>
                {/* EXISTING UI ABOVE */}

                {/* Breakdown table already present */}

                {/* NEW SECTION ADDED */}
                <div className="card-custom-title" style={{ marginTop: 20 }}>
                  Infrastructure Expenses
                </div>

                <InfraExpenses companyId={selectedCompany.id} />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Companies