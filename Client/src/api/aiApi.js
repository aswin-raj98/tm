import api from './axiosInstance'

export const generateTaskSummary = async (taskId) => {
  const response = await api.post(`/ai/summary/${taskId}`)
  return response.data
}

export const createDailyPlan = async (focus) => {
  const response = await api.post('/ai/daily-plan', { focus })
  return response.data
}
