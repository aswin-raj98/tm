import api from './axiosInstance'

export const registerUser = async (payload) => {
  const response = await api.post('/auth/register', payload)
  return response.data
}

export const loginUser = async (payload) => {
  const response = await api.post('/auth/login', payload)
  return response.data
}

export const fetchCurrentUser = async () => {
  const response = await api.get('/auth/me')
  return response.data
}

export const savePreferences = async (payload) => {
  const response = await api.put('/auth/preferences', payload)
  return response.data
}
