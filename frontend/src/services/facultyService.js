import api from './api';

export const getFaculty = async () => {
  const response = await api.get('/faculty');
  return response.data;
};

export const addFaculty = async (facultyData) => {
  const response = await api.post('/faculty', facultyData);
  return response.data;
};

export const updateFaculty = async (id, facultyData) => {
  const response = await api.put(`/faculty/${id}`, facultyData);
  return response.data;
};

export const deleteFaculty = async (id) => {
  const response = await api.delete(`/faculty/${id}`);
  return response.data;
};

// Preview faculty Excel file
export const previewFacultyExcel = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/faculty/import/preview', formData);
  return response.data;
};

// Import faculty Excel file
export const importFacultyExcel = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/faculty/import', formData);
  return response.data;
};