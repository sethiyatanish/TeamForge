import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useAuth()

  if (loading) return (
    <div className="d-flex justify-content-center
                    align-items-center"
         style={{ minHeight: '100vh' }}>
      <div className="spinner-border text-primary"
           role="status" />
    </div>
  )

  if (!user) return <Navigate to="/login" replace />

  if (role && user.role !== role)
    return <Navigate to="/login" replace />

  return children
}

export default PrivateRoute