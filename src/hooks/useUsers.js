import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getUsers } from '../services/userService';

const USERS_QUERY_KEY = ['users'];

const useUsers = () => {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: USERS_QUERY_KEY,
    queryFn: getUsers,
    staleTime: Infinity,
  });

  const toggleUserStatus = (user) => {
    const status = user.status === 'Active' ? 'Blocked' : 'Active';
    queryClient.setQueryData(USERS_QUERY_KEY, (list = []) =>
      list.map((u) => (u.id === user.id ? { ...u, status } : u))
    );
    toast.success(`${user.name}: ${status}`);
  };

  return {
    users: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    toggleUserStatus,
  };
};

export default useUsers;
