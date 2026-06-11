import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { loginUser } from '../api/authApi'

const Login = () => {
  const [form, setForm] = useState({
    email: '', password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await loginUser(form)
      const data = res.data.data
      login(data)
      if (data.role === 'ADMIN') navigate('/admin')
      else navigate('/agent')
    } catch (err) {
      setError(
        err.response?.data?.message
        || 'Login failed. Check credentials.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-logo">
          Team<span>Forge</span>
        </div>
        <p style={{
          fontSize: '14px', color: '#868e96',
          marginBottom: '28px'
        }}>
          Sign in to your account
        </p>

        {error && (
          <div className="alert alert-danger
                          alert-custom mb-3">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label"
                   style={{ fontSize: '13px',
                            fontWeight: 600 }}>
              Email
            </label>
            <input
              type="email"
              name="email"
              className="form-control form-control-custom"
              placeholder="you@company.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="mb-4">
            <label className="form-label"
                   style={{ fontSize: '13px',
                            fontWeight: 600 }}>
              Password
            </label>
            <input
              type="password"
              name="password"
              className="form-control form-control-custom"
              placeholder="Enter password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary
                       btn-primary-custom"
            disabled={loading}>
            {loading
              ? 'Signing in...'
              : 'Sign In'}
          </button>
        </form>
        <div className="mt-3 text-center">
          <p style={{ fontSize: '13px', color: '#868e96', marginBottom: '8px' }}>
            Don't have an account? <Link to="/register">Register Admin</Link>
          </p>
          <p style={{ fontSize: '13px', color: '#868e96' }}>
            Are you an agent? <Link to="/request-access">Request Access</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login