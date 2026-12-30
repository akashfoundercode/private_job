import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getJobs } from '../services/jobService';

const JOBS_QUERY_KEY = ['jobs'];

const useJobs = () => {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: JOBS_QUERY_KEY,
    queryFn: getJobs,
    staleTime: Infinity,
  });

  const addJob = (payload) => {
    queryClient.setQueryData(JOBS_QUERY_KEY, (list = []) => [
      { id: list.length ? Math.max(...list.map((j) => j.id)) + 1 : 1, applications: 0, ...payload },
      ...list,
    ]);
    toast.success(`Job "${payload.title}" added`);
  };

  const updateJob = (id, payload) => {
    queryClient.setQueryData(JOBS_QUERY_KEY, (list = []) =>
      list.map((j) => (j.id === id ? { ...j, ...payload } : j))
    );
    toast.success(`Job "${payload.title}" updated`);
  };

  const deleteJob = (job) => {
    queryClient.setQueryData(JOBS_QUERY_KEY, (list = []) =>
      list.filter((j) => j.id !== job.id)
    );
    toast.success(`Job "${job.title}" deleted`);
  };

  const toggleJobStatus = (job) => {
    const status = job.status === 'Active' ? 'Inactive' : 'Active';
    queryClient.setQueryData(JOBS_QUERY_KEY, (list = []) =>
      list.map((j) => (j.id === job.id ? { ...j, status } : j))
    );
    toast.success(`${job.title}: ${status}`);
  };

  return {
    jobs: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    addJob,
    updateJob,
    deleteJob,
    toggleJobStatus,
  };
};

export default useJobs;
