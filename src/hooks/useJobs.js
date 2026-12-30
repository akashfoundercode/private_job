import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { updateJobStatus, createJobApi, deleteJobApi, getJobs, updateJobApi } from '../services/jobService';

const JOBS_QUERY_KEY = ['jobs'];

const useJobs = () => {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: JOBS_QUERY_KEY,
    queryFn: () => getJobs(),
    retry: false,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: JOBS_QUERY_KEY });

  const addJob = async (payload) => {
    try {
      await createJobApi(payload);
      await invalidate();
      toast.success(`Job "${payload.title}" published`);
      return true;
    } catch (err) {
      toast.error(err.message || 'Failed to publish job');
    }
  };

  const updateJob = async (id, payload) => {
    try {
      await updateJobApi(id, payload);
      await invalidate();
      toast.success(`Job "${payload.title}" updated`);
      return true;
    } catch (err) {
      toast.error(err.message || 'Failed to update job');
    }
  };

  const deleteJob = async (job) => {
    try {
      await deleteJobApi(job.id);
      await invalidate();
      toast.success(`Job "${job.title}" deleted`);
      return true;
    } catch (err) {
      toast.error(err.message || 'Failed to delete job');
    }
  };

  const toggleJobStatus = async (job) => {
    const nextStatus = job.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await updateJobStatus(job.id, nextStatus);
      await invalidate();
      toast.success(`${job.title}: ${nextStatus}`);
      return true;
    } catch (err) {
      toast.error(err.message || 'Failed to update job status');
    }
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
