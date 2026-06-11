import api from './axios'

export const submitOnboardingRequest = (data) =>
  api.post('/onboarding/request', data)

export const getAllOnboardingRequests = () =>
  api.get('/onboarding/requests')

export const approveOnboardingRequest = (id, data) =>
  api.post(`/onboarding/requests/${id}/approve`, data)

export const rejectOnboardingRequest = (id, reason) =>
  api.post(`/onboarding/requests/${id}/reject`, reason)
