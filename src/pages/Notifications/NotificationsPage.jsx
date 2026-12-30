import ActionButton from '../../components/ActionButton';
import usePendingAction from '../../hooks/usePendingAction';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, Send, X } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/DataTable';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import usePagination from '../../hooks/usePagination';
import useUsers from '../../hooks/useUsers';
import { getNotifications, sendNotificationApi } from '../../services/adminModulesService';
import { NO_DATA } from '../../utils/formatters';

export default function NotificationsPage() {
  const action = usePendingAction();
  const queryClient = useQueryClient();
  const { data: history = [], isLoading, isError } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => getNotifications(),
    retry: false,
  });
  const { users } = useUsers();
  const [open, setOpen] = useState(false);
  const [sendTo, setSendTo] = useState('All Users');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  const { page, totalPages, totalItems, startIndex, endIndex, paginatedItems, setPage } = usePagination(history, 10);

  const filteredUsers = users.filter(
    (u) =>
      `${u.name} ${u.mobile}`.toLowerCase().includes(userSearch.toLowerCase()) &&
      !selectedUsers.some((s) => s.id === u.id)
  );

  const handleSend = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    const payload =
      sendTo === 'All Users'
        ? { title, message, target: 'all' }
        : { title, message, target: 'users', user_ids: selectedUsers.map((u) => u.id) };

    try {
      await sendNotificationApi(payload);
      await queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('Notification sent');
      setTitle('');
      setMessage('');
      setSelectedUsers([]);
      setOpen(false);
    } catch (err) {
      toast.error(err.message || 'Failed to send notification');
    }
  };

  if (isLoading) return <Loader label="Loading notifications…" />;

  return (
    <section className="card space-y-5 rounded-xl shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">Notification History</h2>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn btn-solid inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-bold"
        >
          <Send size={16} /> Send Notification
        </button>
      </div>

      <DataTable
        rows={isError ? [] : paginatedItems}
        emptyMessage={isError ? 'Could not load records. Please retry.' : NO_DATA}
        columns={[
          { label: 'S.No.', render: (r) => `${r.id}.` },
          { label: 'Title', render: (r) => <b>{r.title}</b> },
          { label: 'Message', key: 'message' },
          { label: 'Sent To', key: 'sentTo' },
          { label: 'Total Users', key: 'totalUsers' },
          { label: 'Date & Time', render: (r) => <span className="whitespace-nowrap">{r.dateTime}</span> },
          { label: 'Read', key: 'readCount' },
        ]}
      />
      <Pagination page={page} totalPages={totalPages} totalItems={totalItems} startIndex={startIndex} endIndex={endIndex} onPageChange={setPage} itemLabel="notifications" />

      <Modal busy={action.pending} open={open} onClose={() => setOpen(false)} title="Send Notification">
        <form onSubmit={action.submit(handleSend)} className="space-y-4">
          <div>
            <p className="text-sm font-semibold">Send To</p>
            <div className="mt-2 flex flex-wrap gap-4 text-sm font-medium">
              {['All Users', 'Selected Users', 'Single User'].map((opt) => (
                <label key={opt} className="flex cursor-pointer items-center gap-1.5">
                  <input type="radio" name="sendTo" checked={sendTo === opt} onChange={() => setSendTo(opt)} className="accent-primary" />
                  {opt}
                </label>
              ))}
            </div>
          </div>

          {sendTo !== 'All Users' && (
            <div className="space-y-2">
              <div className="relative">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search by name or mobile number"
                  className="h-10 w-full rounded-lg border border-line pl-9 pr-3 text-sm"
                />
              </div>
              {userSearch && filteredUsers.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {filteredUsers.slice(0, 6).map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => { setSelectedUsers([...selectedUsers, u]); setUserSearch(''); }}
                      className="cursor-pointer rounded-md border border-line bg-page px-2.5 py-1 text-xs font-semibold hover:border-primary hover:text-primary"
                    >
                      + {u.name}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-1.5">
                {selectedUsers.map((u) => (
                  <span key={u.id} className="inline-flex items-center gap-1 rounded-full bg-primary-light px-3 py-1 text-xs font-bold text-primary">
                    {u.name}
                    <button type="button" onClick={() => setSelectedUsers(selectedUsers.filter((x) => x.id !== u.id))} className="cursor-pointer">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          <label className="block text-sm font-semibold">
            Notification Title
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New Job Openings" className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal" />
          </label>
          <label className="block text-sm font-semibold">
            Notification Message
            <textarea required rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="New jobs are available in your category." className="mt-1 w-full rounded-lg border border-line p-3 text-sm font-normal" />
          </label>
          <div className="flex justify-end gap-2 border-t border-line pt-3">
            <button type="button" onClick={() => setOpen(false)} className="btn cursor-pointer">Cancel</button>
            <ActionButton pending={action.pending} label="Sending…" type="submit" className="btn btn-solid inline-flex cursor-pointer items-center gap-1.5">
              <Send size={15} /> Send Notification
            </ActionButton>
          </div>
        </form>
      </Modal>
    </section>
  );
}
