import api from './axiosInstance'

export const fetchNotifications = async () => {
  const response = await api.get('/notifications')
  return response.data
}

export const markNotificationRead = async (notificationId) => {
  const response = await api.post(`/notifications/${notificationId}/read`)
  return response.data
}

export const markAllNotificationsRead = async () => {
  const response = await api.post('/notifications/read-all')
  return response.data
}
