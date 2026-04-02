import api from './axiosInstance'

export const fetchClassrooms = async () => {
  const response = await api.get('/classrooms')
  return response.data
}

export const createClassroom = async (payload) => {
  const response = await api.post('/classrooms', payload)
  return response.data
}

export const joinClassroom = async (inviteCode) => {
  const response = await api.post('/classrooms/join/with-code', { inviteCode })
  return response.data
}

export const fetchClassroomAnalytics = async () => {
  const response = await api.get('/classrooms/analytics/summary')
  return response.data
}

export const fetchActivitySummary = async () => {
  const response = await api.get('/classrooms/activity/summary')
  return response.data
}

export const fetchClassroomInsights = async (classroomId) => {
  const response = await api.get(`/classrooms/insights/${classroomId}`)
  return response.data
}

export const updateClassroom = async (classroomId, payload) => {
  const response = await api.patch(`/classrooms/${classroomId}`, payload)
  return response.data
}

export const archiveClassroom = async (classroomId) => {
  const response = await api.post(`/classrooms/${classroomId}/archive`)
  return response.data
}

export const removeStudentFromClassroom = async (classroomId, studentId) => {
  const response = await api.delete(`/classrooms/${classroomId}/students/${studentId}`)
  return response.data
}

export const fetchStudentHistory = async (classroomId, studentId) => {
  const response = await api.get(`/classrooms/${classroomId}/students/${studentId}/history`)
  return response.data
}

export const fetchAnnouncements = async (classroomId) => {
  const response = await api.get(`/classrooms/${classroomId}/announcements`)
  return response.data
}

export const createAnnouncement = async (classroomId, payload) => {
  const response = await api.post(`/classrooms/${classroomId}/announcements`, payload)
  return response.data
}
