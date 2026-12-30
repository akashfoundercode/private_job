import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  createCategoryApi,
  deleteCategoryApi,
  getCategories,
  updateCategoryApi,
} from '../services/categoryService';

const CATEGORIES_QUERY_KEY = ['categories'];

const useCategories = () => {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: CATEGORIES_QUERY_KEY,
    queryFn: () => getCategories(),
    retry: false,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });

  const addCategory = async (payload) => {
    try {
      await createCategoryApi(payload);
      await invalidate();
      toast.success(`Category "${payload.name}" added`);
      return true;
    } catch (err) {
      toast.error(err.message || 'Failed to add category');
    }
  };

  const updateCategory = async (id, payload) => {
    try {
      await updateCategoryApi(id, payload);
      await invalidate();
      toast.success(`Category "${payload.name}" updated`);
      return true;
    } catch (err) {
      toast.error(err.message || 'Failed to update category');
    }
  };

  const deleteCategory = async (category) => {
    try {
      await deleteCategoryApi(category);
      await invalidate();
      toast.success(`Category "${category.name}" deleted`);
      return true;
    } catch (err) {
      await invalidate();
      const current = queryClient.getQueryData(CATEGORIES_QUERY_KEY)?.find(c => c.id === category.id);
      if (!Number(current?.totalJobs)) toast.error(err.message || 'Failed to delete category');
    }
  };

  const toggleCategoryStatus = async (category) => {
    const nextStatus = category.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await updateCategoryApi(category.id, { ...category, status: nextStatus });
      await invalidate();
      toast.success(`${category.name}: ${nextStatus}`);
      return true;
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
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
