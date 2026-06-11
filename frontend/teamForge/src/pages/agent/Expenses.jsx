import { useState, useEffect } from 'react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import {
  addExpense,
  getMyExpenses,
  updateExpense,
  deleteExpense
} from '../../api/expenseApi'

const CATEGORIES = [
  'ELECTRICITY',
  'RENT',
  'INTERNET',
  'LAPTOP_RENT',
  'EVENT',
  'MISCELLANEOUS'
]

const CATEGORY_LABELS = {
  ELECTRICITY: 'Electricity Bill',
  RENT: 'Office Rent',
  INTERNET: 'Internet / WiFi',
  LAPTOP_RENT: 'Laptop Rent',
  EVENT: 'Festival / Event',
  MISCELLANEOUS: 'Miscellaneous'
}

const CATEGORY_COLORS = {
  ELECTRICITY: { bg: '#fff3bf', color: '#e67700' },
  RENT: { bg: '#e7f5ff', color: '#1971c2' },
  INTERNET: { bg: '#f3f0ff', color: '#6741d9' },
  LAPTOP_RENT: { bg: '#ebfbee', color: '#2b8a3e' },
  EVENT: { bg: '#fff0f6', color: '#c2255c' },
  MISCELLANEOUS: { bg: '#f8f9fa', color: '#495057' }
}

const Expenses = () => {
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editingId, setEditingId] = useState(null)
  
  const [form, setForm] = useState({
    category: 'ELECTRICITY',
    description: '',
    amount: '',
    expenseDate: new Date()
      .toISOString().split('T')[0]
  })
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] =
    useState(false)

  useEffect(() => {
    fetchExpenses()
  }, [])

  const fetchExpenses = async () => {
    try {
      const res = await getMyExpenses()
      setExpenses(res.data.data || [])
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

  const handleEdit = (expense) => {
    setForm({
      category: expense.category,
      description: expense.description,
      amount: expense.amount,
      expenseDate: expense.expenseDate
    })
    setEditingId(expense.id)
    setIsEditing(true)
    setShowForm(true)
  }

  const handleCancel = () => {
    setForm({
      category: 'ELECTRICITY',
      description: '',
      amount: '',
      expenseDate: new Date()
        .toISOString().split('T')[0]
    })
    setIsEditing(false)
    setEditingId(null)
    setShowForm(false)
    setFormError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormLoading(true)
    try {
      const payload = {
        ...form,
        amount: parseFloat(form.amount)
      }
      
      if (isEditing) {
        await updateExpense(editingId, payload)
      } else {
        await addExpense(payload)
      }
      
      handleCancel()
      fetchExpenses()
    } catch (err) {
      setFormError(
        err.response?.data?.message
        || `Failed to ${isEditing ? 'update' : 'add'} expense`
      )
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return
    try {
      await deleteExpense(id)
      fetchExpenses()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete expense')
    }
  }

  const totalAmount = expenses.reduce(
    (sum, e) => sum + (e.amount || 0), 0)

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div className="main-content">
        <Navbar title="Company Expenses" />

        {/* Summary Cards by Category */}
        <div className="row g-3 mb-4">
          {CATEGORIES.map(cat => {
            const catExpenses = expenses.filter(
              e => e.category === cat)
            const catTotal = catExpenses.reduce(
              (sum, e) => sum + (e.amount || 0), 0)
            if (catTotal === 0) return null
            const style = CATEGORY_COLORS[cat]
            return (
              <div className="col-md-4" key={cat}>
                <div className="stat-card">
                  <div className="stat-icon"
                    style={{
                      background: style.bg,
                      color: style.color,
                      fontSize: 13,
                      fontWeight: 700
                    }}>
                    {CATEGORY_LABELS[cat]
                      .split(' ')[0]}
                  </div>
                  <div className="stat-value"
                    style={{ fontSize: 20 }}>
                    ₹{catTotal.toLocaleString(
                      'en-IN')}
                  </div>
                  <div className="stat-label">
                    {CATEGORY_LABELS[cat]}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="card-custom">
          <div className="d-flex
                          justify-content-between
                          align-items-center
                          card-custom-title">
            <div>
              All Expenses
              <span style={{
                marginLeft: 12,
                fontSize: 13,
                color: '#c92a2a',
                fontWeight: 700
              }}>
                Total: ₹{totalAmount
                  .toLocaleString('en-IN')}
              </span>
            </div>
            <button
              className={`btn btn-sm ${showForm ? 'btn-outline-secondary' : 'btn-primary'}`}
              onClick={showForm ? handleCancel : () => setShowForm(true)}>
              {showForm ? 'Cancel'
                : '+ Add Expense'}
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit}
              className="mb-4 p-3"
              style={{
                background: '#f8f9fa',
                borderRadius: 10
              }}>
              <h6 className="fw-bold mb-3">{isEditing ? 'Edit Expense' : 'Add New Expense'}</h6>
              {formError && (
                <div className="alert
                               alert-danger
                               alert-custom mb-3">
                  {formError}
                </div>
              )}
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label"
                    style={{ fontSize: 13,
                             fontWeight: 600 }}>
                    Category *
                  </label>
                  <select
                    name="category"
                    className="form-control
                               form-control-custom"
                    value={form.category}
                    onChange={handleChange}>
                    {CATEGORIES.map(c => (
                      <option key={c} value={c}>
                        {CATEGORY_LABELS[c]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label"
                    style={{ fontSize: 13,
                             fontWeight: 600 }}>
                    Description *
                  </label>
                  <input
                    name="description"
                    className="form-control
                               form-control-custom"
                    placeholder="e.g. June rent payment"
                    value={form.description}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label"
                    style={{ fontSize: 13,
                             fontWeight: 600 }}>
                    Amount (₹) *
                  </label>
                  <input
                    name="amount"
                    type="number"
                    className="form-control
                               form-control-custom"
                    placeholder="e.g. 45000"
                    value={form.amount}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label"
                    style={{ fontSize: 13,
                             fontWeight: 600 }}>
                    Date *
                  </label>
                  <input
                    name="expenseDate"
                    type="date"
                    className="form-control
                               form-control-custom"
                    value={form.expenseDate}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-1
                                d-flex
                                align-items-end">
                  <button
                    type="submit"
                    className={`btn ${isEditing ? 'btn-warning' : 'btn-success'} w-100`}
                    disabled={formLoading}>
                    {formLoading ? '...' : (isEditing ? 'Update' : 'Add')}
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
          ) : expenses.length === 0 ? (
            <div className="empty-state">
              <p>No expenses yet.
                 Add your first expense above.</p>
            </div>
          ) : (
            <table className="table
                              table-custom w-100">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map(e => {
                  const style =
                    CATEGORY_COLORS[e.category]
                  return (
                    <tr key={e.id}>
                      <td>
                        <span style={{
                          background: style?.bg,
                          color: style?.color,
                          padding: '3px 10px',
                          borderRadius: 20,
                          fontSize: 12,
                          fontWeight: 600
                        }}>
                          {CATEGORY_LABELS[
                            e.category]}
                        </span>
                      </td>
                      <td>{e.description}</td>
                      <td>
                        <strong>
                          ₹{e.amount
                              ?.toLocaleString(
                                'en-IN')}
                        </strong>
                      </td>
                      <td style={{ fontSize: 12 }}>
                        {e.expenseDate}
                      </td>
                      <td className="text-end">
                        <div className="d-flex gap-2 justify-content-end">
                          <button 
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleEdit(e)}
                            style={{ padding: '2px 8px', fontSize: 12 }}
                          >
                            Edit
                          </button>
                          <button 
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(e.id)}
                            style={{ padding: '2px 8px', fontSize: 12 }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

export default Expenses