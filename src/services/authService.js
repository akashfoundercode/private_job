import apiClient, { setAdminToken } from './apiClient';
import { API_ENDPOINTS } from '../constants/apiEndpoints';

export const loginAdmin = async ({ username, password }) => {
  const res = await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, { username, password });
  const token = res?.token || res?.data?.token || '';
  if (!token) throw new Error('Missing admin token in login response');
  setAdminToken(token);
  const user = res?.user || res?.admin || res?.data?.user || res?.data?.admin || { name: username };
  return { token, user: { ...user, name: user.full_name || user.name || user.username || username } };
};

export async function changePassword({ current, next, confirm }) {
  if (!current || !next || !confirm) throw new Error('Fill in all three password fields.');
  if (next !== confirm) throw new Error('New passwords do not match.');
  if (current === next) throw new Error('Choose a different new password.');

  const result = await apiClient.post(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, {
    current_password: current,
    new_password: next,
    confirm_password: confirm,
  });
  if (result?.error) throw new Error(result.error);
  const token = result?.token || result?.data?.token;
  if (token) setAdminToken(token);
}
