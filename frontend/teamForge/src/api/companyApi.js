import api from './axios'

export const createCompany = (data) =>
  api.post('/companies', data)

export const getAllCompanies = () =>
  api.get('/companies')

export const getMyCompany = () =>
  api.get('/companies/me')

export const getCompanyFinancialSummary = (id) =>
  api.get(`/companies/${id}/financial-summary`)