import { useState } from 'react'
import { Link } from 'react-router-dom'
import { submitOnboardingRequest } from '../api/onboardingApi'

const RequestAccess = () => {
  const [form, setForm] = useState({
    requesterName: '',
    contactEmail: '',
    companyName: '',
    industry: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await submitOnboardingRequest(form)
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="login-wrapper">
        <div className="login-card text-center">
          <div className="mb-4" style={{ fontSize: '48px' }}>✅</div>
          <h2 className="mb-3">Request Submitted!</h2>
          <p className="text-muted mb-4">
            Our admin team will review your request. If approved, you will receive your credentials via email.
          </p>
          <Link to="/login" className="btn btn-primary-custom">Back to Login</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-logo">
          Team<span>Forge</span>
        </div>
        <h4 className="mb-3">Partner with Us</h4>
        <p className="text-muted mb-4" style={{ fontSize: '14px' }}>
          Fill out the form below to request an Agent account.
        </p>

        {error && <div className="alert alert-danger alert-custom mb-3">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-bold" style={{ fontSize: '13px' }}>Full Name</label>
            <input 
              type="text" 
              name="requesterName" 
              className="form-control form-control-custom" 
              placeholder="Enter your name"
              onChange={handleChange}
              required 
            />
          </div>
          <div className="mb-3">
            <label className="form-label fw-bold" style={{ fontSize: '13px' }}>Contact Email</label>
            <input 
              type="email" 
              name="contactEmail" 
              className="form-control form-control-custom" 
              placeholder="your@email.com"
              onChange={handleChange}
              required 
            />
          </div>
          <div className="mb-3">
            <label className="form-label fw-bold" style={{ fontSize: '13px' }}>Company Name</label>
            <input 
              type="text" 
              name="companyName" 
              className="form-control form-control-custom" 
              placeholder="e.g. Acme Corp"
              onChange={handleChange}
              required 
            />
          </div>
          <div className="mb-4">
            <label className="form-label fw-bold" style={{ fontSize: '13px' }}>Industry</label>
            <input 
              type="text" 
              name="industry" 
              className="form-control form-control-custom" 
              placeholder="e.g. Technology"
              onChange={handleChange}
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary-custom" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
        <div className="mt-4 text-center">
          <Link to="/login" className="text-decoration-none" style={{ fontSize: '13px', fontWeight: 600 }}>
            ← Back to Login
          </Link>
        </div>
      </div>
    </div>
  )
}

export default RequestAccess
