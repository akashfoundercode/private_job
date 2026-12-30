import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getUsers, toggleUserStatusApi } from '../services/userService';

const USERS_QUERY_KEY = ['users'];

const useUsers = () => {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: USERS_QUERY_KEY,
    queryFn: () => getUsers(),
    retry: false,
  });

  const toggleUserStatus = async (user) => {
    try {
      await toggleUserStatusApi(user.id);
      const nextStatus = user.status === 'Active' ? 'Blocked' : 'Active';
      queryClient.setQueryData(USERS_QUERY_KEY, (list = []) =>
        list.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
      );
      toast.success(`${user.name}: ${nextStatus}`);
      return true;
    } catch (err) {
      toast.error(err.message || 'Failed to update user status');
    }
  };

  return {
    users: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    errorMessage: query.error?.message,
    toggleUserStatus,
  };
};

export default useUsers;
