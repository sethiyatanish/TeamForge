import { useNavigate } from 'react-router-dom'

const NotFound = () => {
  const navigate = useNavigate()
  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <h1 style={{ fontSize: 64, fontWeight: 700,
                   color: '#1e2a3a' }}>404</h1>
      <p style={{ color: '#868e96', marginBottom: 24 }}>
        Page not found
      </p>
      <button
        className="btn btn-primary"
        onClick={() => navigate(-1)}>
        Go Back
      </button>
    </div>
  )
}

export default NotFound