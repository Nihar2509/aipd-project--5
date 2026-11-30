import api from './api';

export const login = async (email, password) => {
  const response = await api.post('/auth/login', {
    email,
    password
  });

  return response.data;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const getCurrentUser = () => {
  const user = localStorage.getItem('user');

  return user ? JSON.parse(user) : null;
};

export const saveAuthData = (data) => {
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
};