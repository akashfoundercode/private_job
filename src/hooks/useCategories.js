import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getCategories } from '../services/categoryService';

const CATEGORIES_QUERY_KEY = ['categories'];

const useCategories = () => {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: CATEGORIES_QUERY_KEY,
    queryFn: getCategories,
    staleTime: Infinity,
  });

  const addCategory = (payload) => {
    queryClient.setQueryData(CATEGORIES_QUERY_KEY, (list = []) => [
      { id: list.length ? Math.max(...list.map((c) => c.id)) + 1 : 1, totalJobs: 0, ...payload },
      ...list,
    ]);
    toast.success(`Category "${payload.name}" added`);
  };

  const updateCategory = (id, payload) => {
    queryClient.setQueryData(CATEGORIES_QUERY_KEY, (list = []) =>
      list.map((c) => (c.id === id ? { ...c, ...payload } : c))
    );
    toast.success(`Category "${payload.name}" updated`);
  };

  const deleteCategory = (category) => {
    queryClient.setQueryData(CATEGORIES_QUERY_KEY, (list = []) =>
      list.filter((c) => c.id !== category.id)
    );
    toast.success(`Category "${category.name}" deleted`);
  };

  const toggleCategoryStatus = (category) => {
    const status = category.status === 'Active' ? 'Inactive' : 'Active';
    queryClient.setQueryData(CATEGORIES_QUERY_KEY, (list = []) =>
      list.map((c) => (c.id === category.id ? { ...c, status } : c))
    );
    toast.success(`${category.name}: ${status}`);
  };

  return {
    categories: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    addCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryStatus,
  };
};

export default useCategories;
