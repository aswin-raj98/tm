import api from './axiosInstance';

export const fetchTasks = async (filters = {}) => {
  const response = await api.get('/tasks', {
    params: filters,
  });
  return response.data;
};

export const createTask = async (taskData) => {
  const response = await api.post('/tasks', taskData);
  return response.data;
};

export const updateTask = async (taskId, updates) => {
  const response = await api.put(`/tasks/${taskId}`, updates);
  return response.data;
};

export const deleteTask = async (taskId) => {
  const response = await api.delete(`/tasks/${taskId}`);
  return response.data;
};

export const submitTask = async (taskId, { file, submissionText }) => {
  const formData = new FormData()
  formData.append('submissionText', submissionText)

  if (file) {
    formData.append('submissionFiles', file)
  }

  const response = await api.post(`/tasks/${taskId}/submit`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return response.data
}

export const reviewTask = async (taskId, payload) => {
  const response = await api.post(`/tasks/${taskId}/review`, payload)
  return response.data
}
