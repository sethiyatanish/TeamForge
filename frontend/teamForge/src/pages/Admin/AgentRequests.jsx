import { useState, useEffect } from 'react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import { getAllOnboardingRequests, approveOnboardingRequest, rejectOnboardingRequest } from '../../api/onboardingApi'

const AgentRequests = () => {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedRequest, setSelectedProject] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [approvalData, setApprovalData] = useState({
    assignedEmail: '',
    password: '',
    adminNotes: ''
  })
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      const res = await getAllOnboardingRequests()
      setRequests(res.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleApproveClick = (req) => {
    setSelectedProject(req)
    setApprovalData({
      assignedEmail: `${req.requesterName.toLowerCase().replace(/\s/g, '.')}@${req.companyName.toLowerCase().replace(/\s/g, '')}.com`,
      password: 'Welcome' + Math.floor(1000 + Math.random() * 9000),
      adminNotes: ''
    })
    setShowModal(true)
  }

  const submitApproval = async () => {
    setActionLoading(true)
    try {
      await approveOnboardingRequest(selectedRequest.id, approvalData)
      setShowModal(false)
      fetchRequests()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to approve')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div className="main-content">
        <Navbar title="Agent Onboarding Requests" />

        <div className="card-custom">
          <div className="card-custom-title">Pending & Past Requests</div>
          {loading ? (
            <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
          ) : requests.length === 0 ? (
            <div className="empty-state"><p>No requests found.</p></div>
          ) : (
            <div className="table-responsive">
              <table className="table table-custom w-100">
                <thead>
                  <tr>
                    <th>Requester</th>
                    <th>Company</th>
                    <th>Industry</th>
                    <th>Contact</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map(req => (
                    <tr key={req.id}>
                      <td><strong>{req.requesterName}</strong></td>
                      <td>{req.companyName}</td>
                      <td>{req.industry}</td>
                      <td>{req.contactEmail}</td>
                      <td>
                        <span className={
                          req.status === 'APPROVED' ? 'badge-profit' : 
                          req.status === 'REJECTED' ? 'badge-loss' : 'badge-permanent'
                        }>
                          {req.status}
                        </span>
                      </td>
                      <td>
                        {req.status === 'PENDING' && (
                          <div className="d-flex gap-2">
                            <button className="btn btn-sm btn-primary" onClick={() => handleApproveClick(req)}>Approve</button>
                            <button className="btn btn-sm btn-outline-danger" onClick={async () => {
                              if(window.confirm('Reject this request?')) {
                                await rejectOnboardingRequest(req.id, "Rejected by admin")
                                fetchRequests()
                              }
                            }}>Reject</button>
                          </div>
                        )}
                        {req.status === 'APPROVED' && <span className="text-muted small">ID: {req.assignedEmail}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Approval Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">Verify & Onboard Agent</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                <p className="text-muted small mb-4">Assign specific credentials for <strong>{selectedRequest?.requesterName}</strong>.</p>
                <div className="mb-3">
                  <label className="form-label small fw-bold">Assigned Email ID</label>
                  <input 
                    type="email" 
                    className="form-control form-control-custom" 
                    value={approvalData.assignedEmail}
                    onChange={(e) => setApprovalData({...approvalData, assignedEmail: e.target.value})}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-bold">Login Password</label>
                  <input 
                    type="text" 
                    className="form-control form-control-custom" 
                    value={approvalData.password}
                    onChange={(e) => setApprovalData({...approvalData, password: e.target.value})}
                  />
                </div>
                <div className="mb-0">
                  <label className="form-label small fw-bold">Admin Notes (Optional)</label>
                  <textarea 
                    className="form-control form-control-custom" 
                    rows="2"
                    onChange={(e) => setApprovalData({...approvalData, adminNotes: e.target.value})}
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-light px-4" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="button" className="btn btn-primary px-4" disabled={actionLoading} onClick={submitApproval}>
                  {actionLoading ? 'Creating Account...' : 'Complete Onboarding'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AgentRequests
