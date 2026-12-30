import { useDispatch, useSelector } from 'react-redux';
import { login as loginAction, logout as logoutAction } from '../store/slices/authSlice';

const useAuth = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const login = (payload) => dispatch(loginAction(payload));
  const logout = () => dispatch(logoutAction());

  return { user, isAuthenticated: Boolean(user), login, logout };
};

export default useAuth;
