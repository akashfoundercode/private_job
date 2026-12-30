import { createSlice } from '@reduxjs/toolkit';
import { clearAdminToken, getAdminToken } from '../../services/apiClient';

const savedUser = (() => {
  try {
    const raw = localStorage.getItem('adminUser');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: getAdminToken() ? savedUser || { name: 'Admin' } : null,
  },
  reducers: {
    login: (state, action) => {
      state.user = action.payload;
      localStorage.setItem('adminUser', JSON.stringify(action.payload));
    },
    logout: (state) => {
      state.user = null;
      localStorage.removeItem('adminUser');
      clearAdminToken();
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
