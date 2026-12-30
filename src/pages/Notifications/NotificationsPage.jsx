import { useState } from 'react';
import { Search, Send, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../../components/Badge';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import usePagination from '../../hooks/usePagination';

const INITIAL_HISTORY = [
  { id: 1, title: 'New Jobs', message: 'Explore the latest IT jobs.', sentTo: 'All Users', totalUsers: '12,480', dateTime: '30 Dec 2026 10:30 AM', status: 'Sent' },
  { id: 2, title: 'Plan Reminder', message: 'Your plan expires soon.', sentTo: 'Selected Users', totalUsers: '25', dateTime: '29 Dec 2026 04:15 PM', status: 'Sent' },
  { id: 3, title: 'CV Update', message: 'Please upload a clear CV.', sentTo: 'Single User', totalUsers: '1', dateTime: '29 Dec 2026 02:20 PM', status: 'Failed' },
  { id: 4, title: 'New Opening', message: 'Apply for a sales role.', sentTo: 'Selected Users', totalUsers: '48', dateTime: '28 Dec 2026 11:45 AM', status: 'Sent' },
  { id: 5, title: 'Payment Approved', message: 'Your monthly plan is active.', sentTo: 'Single User', totalUsers: '1', dateTime: '27 Dec 2026 03:10 PM', status: 'Sent' },
  { id: 6, title: 'Job Alert', message: 'New teaching jobs are live.', sentTo: 'All Users', totalUsers: '12,410', dateTime: '26 Dec 2026 09:00 AM', status: 'Sent' },
];

const SAMPLE_USERS = ['Rahul Kumar', 'Priya Singh', 'Amit Verma', 'Neha Sharma', 'Ravi Gupta'];

export default function NotificationsPage() {
  const [history, setHistory] = useState(INITIAL_HISTORY);
  const [open, setOpen] = useState(false);
  const [sendTo, setSendTo] = useState('Selected Users');
  const [selectedUsers, setSelectedUsers] = useState(['Rahul Kumar', 'Priya Singh']);
  const [userSearch, setUserSearch] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  const { page, totalPages, totalItems, startIndex, endIndex, paginatedItems, setPage } = usePagination(history, 10);

  const filteredUsers = SAMPLE_USERS.filter(
    (u) => u.toLowerCase().includes(userSearch.toLowerCase()) && !selectedUsers.includes(u)
  );

  const handleSend = (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    const count = sendTo === 'All Users' ? '12,480' : sendTo === 'Single User' ? '1' : String(selectedUsers.length || 1);
    setHistory((prev) => [
      { id: prev.length + 1, title, message, sentTo: sendTo, totalUsers: count, dateTime: '30 Dec 2026 03:05 PM', status: 'Sent' },
      ...prev,
    ]);
    toast.success('Notification sent');
    setTitle('');
    setMessage('');
    setOpen(false);
  };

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
        rows={paginatedItems}
        columns={[
          { label: 'S.No.', render: (r) => `${r.id}.` },
          { label: 'Title', render: (r) => <b>{r.title}</b> },
          { label: 'Message', key: 'message' },
          { label: 'Sent To', key: 'sentTo' },
          { label: 'Total Users', key: 'totalUsers' },
          { label: 'Date & Time', render: (r) => <span className="whitespace-nowrap">{r.dateTime}</span> },
          { label: 'Status', render: (r) => <Badge value={r.status} /> },
        ]}
      />
      <Pagination page={page} totalPages={totalPages} totalItems={totalItems} startIndex={startIndex} endIndex={endIndex} onPageChange={setPage} itemLabel="notifications" />

      <Modal open={open} onClose={() => setOpen(false)} title="Send Notification">
        <form onSubmit={handleSend} className="space-y-4">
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
                  {filteredUsers.map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => { setSelectedUsers([...selectedUsers, u]); setUserSearch(''); }}
                      className="cursor-pointer rounded-md border border-line bg-page px-2.5 py-1 text-xs font-semibold hover:border-primary hover:text-primary"
                    >
                      + {u}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-1.5">
                {selectedUsers.map((u) => (
                  <span key={u} className="inline-flex items-center gap-1 rounded-full bg-primary-light px-3 py-1 text-xs font-bold text-primary">
                    {u}
                    <button type="button" onClick={() => setSelectedUsers(selectedUsers.filter((x) => x !== u))} className="cursor-pointer">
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
            <textarea required rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="New jobs are available in your category. Open Private Job to explore and apply." className="mt-1 w-full rounded-lg border border-line p-3 text-sm font-normal" />
          </label>
          <div className="flex justify-end gap-2 border-t border-line pt-3">
            <button type="button" onClick={() => setOpen(false)} className="btn cursor-pointer">Cancel</button>
            <button type="submit" className="btn btn-solid inline-flex cursor-pointer items-center gap-1.5">
              <Send size={15} /> Send Notification
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
