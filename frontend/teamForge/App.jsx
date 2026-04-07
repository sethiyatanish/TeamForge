import { BrowserRouter, Routes,
         Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './src/context/AuthContext'
import PrivateRoute from './src/components/PrivateRoute'

import Login          from './src/pages/Login'
import NotFound       from './src/pages/NotFound'
import AdminDashboard from './src/pages/Admin/AdminDashboard'
import Companies      from './src/pages/Admin/Companies'
import CreateAgent    from './src/pages/Admin/CreateAgent'
import AgentDashboard from './src/pages/agent/AgentDashboard'
import Projects       from './src/pages/agent/Projects'
import Employees      from './src/pages/agent/Employees'
import Assignments    from './src/pages/agent/Assignments'
import Financials     from './src/pages/agent/Financials'
import Expenses       from './src/pages/agent/Expenses'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"
            element={<Navigate to="/login" replace />}
          />
          <Route path="/login" element={<Login />} />

          {/* Admin Routes */}
          <Route path="/admin" element={
            <PrivateRoute role="ADMIN">
              <AdminDashboard />
            </PrivateRoute>
          } />
          <Route path="/admin/companies" element={
            <PrivateRoute role="ADMIN">
              <Companies />
            </PrivateRoute>
          } />
          <Route path="/admin/create-agent" element={
            <PrivateRoute role="ADMIN">
              <CreateAgent />
            </PrivateRoute>
          } />

          {/* Agent Routes */}
          <Route path="/agent" element={
            <PrivateRoute role="AGENT">
              <AgentDashboard />
            </PrivateRoute>
          } />
          <Route path="/agent/projects" element={
            <PrivateRoute role="AGENT">
              <Projects />
            </PrivateRoute>
          } />
          <Route path="/agent/employees" element={
            <PrivateRoute role="AGENT">
              <Employees />
            </PrivateRoute>
          } />
          <Route path="/agent/assignments" element={
            <PrivateRoute role="AGENT">
              <Assignments />
            </PrivateRoute>
          } />
          <Route path="/agent/financials" element={
            <PrivateRoute role="AGENT">
              <Financials />
            </PrivateRoute>
          } />
          <Route path="/agent/expenses" element={
            <PrivateRoute role="AGENT">
              <Expenses />
            </PrivateRoute>
          } />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App