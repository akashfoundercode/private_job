import ActionButton from '../../components/ActionButton';
import usePendingAction from '../../hooks/usePendingAction';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Eye, Ban, LockOpen, Crown, Download, Image as ImageIcon,
  ShieldAlert, Search, RotateCcw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/DataTable';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import useUsers from '../../hooks/useUsers';
import useDebounce from '../../hooks/useDebounce';
import usePagination from '../../hooks/usePagination';
import { getUserById } from '../../services/userService';
import { getApplications } from '../../services/adminModulesService';
import { NO_DATA } from '../../utils/formatters';

const INITIAL_FILTERS = { q: '', plan: '', status: '' };

const getInitials = (name = '') =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const DetailRow = ({ label, value, last }) => (
  <div className={`flex items-center justify-between gap-4 py-2.5 text-sm ${last ? '' : 'border-b border-line/80'}`}>
    <span className="font-semibold text-neutral-800">{label}</span>
    <span className="truncate font-medium text-neutral-700">{value}</span>
  </div>
);

const ProgressBar = ({ label, remaining, total }) => {
  if (total === 'Unlimited') return <DetailRow label={label} value={total} />;
  if (remaining == null || total == null || remaining === NO_DATA || total === NO_DATA) {
    return <DetailRow label={label} value={total != null && total !== NO_DATA ? `Limit: ${total}` : remaining ?? NO_DATA} />;
  }
  const pct = total > 0 ? Math.min(100, Math.round((remaining / total) * 100)) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-bold text-neutral-900">{label}</span>
        <span className="font-medium text-neutral-700">{remaining} of {total} remaining</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-200">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export default function UsersPage() {
  const action = usePendingAction();
  const { id: routeUserId } = useParams();
  const { users, isLoading, isError, toggleUserStatus } = useUsers();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [viewUser, setViewUser] = useState(null);
  const [profileTab, setProfileTab] = useState('jobs');
  const [confirmUser, setConfirmUser] = useState(null);
  const debouncedQuery = useDebounce(filters.q, 250);

  const rows = users.filter((u) =>
    `${u.name} ${u.mobile} ${u.email}`.toLowerCase().includes(debouncedQuery.toLowerCase()) &&
    (!filters.plan || u.plan === filters.plan) &&
    (!filters.status || u.status === filters.status)
  );

  const {
    page,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    paginatedItems,
    setPage,
  } = usePagination(rows, 10);

  const set = (key) => (e) => {
    setFilters({ ...filters, [key]: e.target.value });
    setPage(1);
  };

  const select = (key, all, options) => (
    <select
      className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm font-medium text-neutral-800 transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 sm:w-auto"
      value={filters[key]}
      onChange={set(key)}
    >
      <option value="">{all}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );

  const openViewUser = async (user) => {
    setProfileTab('jobs');
    setViewUser(user);
    try {
      const full = await getUserById(user.id);
      const allApps = full.appliedJobsProvided ? [] : await getApplications({ user_id: user.id }).catch(() => []);
      const matchedApps = allApps
        .filter((a) => String(a.userId) === String(user.id))
        .map((a) => ({
          id: a.id,
          title: a.job,
          company: a.company,
          appliedDate: a.date,
          hasCv: a.hasCv,
          cvUrl: a.cvUrl,
          status: a.status,
        }));

      setViewUser(current => String(current?.id) !== String(user.id) ? current : ({
        ...user,
        ...Object.fromEntries(Object.entries(full).filter(([, value]) => value !== NO_DATA && value !== '-')),
        name: full.name && full.name !== NO_DATA ? full.name : user.name,
        username: full.username && full.username !== NO_DATA ? full.username : user.username,
        mobile: full.mobile && full.mobile !== NO_DATA ? full.mobile : user.mobile,
        email: full.email && full.email !== NO_DATA ? full.email : user.email,
        profileImg: full.profileImg || user.profileImg,
        plan: full.plan && full.plan !== NO_DATA ? full.plan : user.plan,
        expiryDate: full.expiryDate && full.expiryDate !== '-' ? full.expiryDate : user.expiryDate,
        status: full.status && full.status !== 'No data' ? full.status : user.status,
        appliedJobs: full.appliedJobs?.length ? full.appliedJobs : matchedApps,
      }));
    } catch {
      toast.error('Could not load full profile');
    }
  };

  useEffect(() => {
    if (!routeUserId) return;
    const found = users.find((u) => String(u.id) === String(routeUserId));
    openViewUser(found || { id: Number(routeUserId) || routeUserId, name: NO_DATA, username: NO_DATA, mobile: NO_DATA, email: NO_DATA, dob: NO_DATA, date: NO_DATA, plan: NO_DATA, planPrice: NO_DATA, startDate: '-', expiryDate: '-', status: 'No data', appliedJobs: [], paymentHistory: [], invitedPeople: [] });
  }, [routeUserId]);

  const handleConfirmToggle = async () => {
    if (!confirmUser) return;
    if (!await toggleUserStatus(confirmUser)) return;
    if (viewUser?.id === confirmUser.id) {
      setViewUser({
        ...viewUser,
        status: confirmUser.status === 'Active' ? 'Blocked' : 'Active',
      });
    }
    setConfirmUser(null);
  };

  const columns = [
    { label: 'S.No.', key: 'id' },
    {
      label: 'Profile',
      render: (u) => (
        <div className="flex items-center gap-3">
          {u.profileImg ? (
            <img src={u.profileImg} alt={u.name} className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-primary-light" />
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-sidebar text-xs font-bold text-white ring-2 ring-primary-light">
              {getInitials(u.name)}
            </span>
          )}
          <div className="min-w-0">
            <p className="whitespace-nowrap font-bold text-neutral-900">{u.name}</p>
            <p className="text-xs text-muted">{u.email}</p>
          </div>
        </div>
      ),
    },
    { label: 'Mobile Number', key: 'mobile' },
    { label: 'Subscription', render: u => u.plan === NO_DATA ? 'No subscription' : u.plan },
    { label: 'Applied Jobs', key: 'jobs' },
    { label: 'Registered On', key: 'date' },
    { label: 'Status', render: (u) => <Badge value={u.status} /> },
    {
      label: 'Actions',
      render: (u) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`View ${u.name}`}
            className="cursor-pointer rounded-lg bg-primary-light/70 p-2 text-primary transition hover:bg-primary hover:text-white"
            onClick={() => openViewUser(u)}
          >
            <Eye size={16} />
          </button>
          <button
            type="button"
            aria-label={`${u.status === 'Active' ? 'Block' : 'Unblock'} ${u.name}`}
            className={`cursor-pointer rounded-lg p-2 transition ${
              u.status === 'Active'
                ? 'bg-danger-light/80 text-danger hover:bg-danger hover:text-white'
                : 'bg-success-light/80 text-success hover:bg-success hover:text-white'
            }`}
            onClick={() => setConfirmUser(u)}
          >
            {u.status === 'Active' ? <Ban size={16} /> : <LockOpen size={16} />}
          </button>
        </div>
      ),
    },
  ];

  if (isLoading) return <Loader label="Loading users…" />;

  const tableRows = isError ? [] : paginatedItems;

  return (
    <section className="card space-y-5 rounded-xl shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">Registered Users</h2>
          <span className="rounded-full bg-accent-light px-3 py-0.5 text-xs font-bold text-neutral-900 sm:text-sm">
            {users.length} Total
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-line/70 bg-page/70 p-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:min-w-64 sm:flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            placeholder="Search by name, mobile or email"
            value={filters.q}
            onChange={set('q')}
          />
        </div>
        {select('plan', 'All Subscriptions', [...new Set(users.map(u => u.plan).filter(plan => plan !== NO_DATA))])}
        {select('status', 'All Statuses', ['Active', 'Blocked'])}
        <button
          type="button"
          className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-primary/40 bg-white px-4 text-sm font-semibold text-primary transition hover:bg-primary-light/50 sm:w-auto"
          onClick={() => {
            setFilters(INITIAL_FILTERS);
            setPage(1);
          }}
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      <DataTable columns={columns} rows={tableRows} emptyMessage={isError ? 'Could not load records. Please retry.' : NO_DATA} />
      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setPage}
        itemLabel="registered users"
      />

      <Modal
        busy={action.pending}
        open={Boolean(viewUser)}
        onClose={() => setViewUser(null)}
        title="User Profile"
        subtitle="Personal info, subscription & activity"
        maxWidth="max-w-5xl"
      >
        {viewUser && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-line bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-lg font-bold text-neutral-900">Personal Information</h4>
                  <button
                    type="button"
                    onClick={() => setConfirmUser(viewUser)}
                    className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-bold transition ${
                      viewUser.status === 'Active'
                        ? 'border-primary text-primary hover:bg-primary hover:text-white'
                        : 'border-success text-success hover:bg-success hover:text-white'
                    }`}
                  >
                    {viewUser.status === 'Active' ? 'Block User' : 'Unblock User'}
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-3.5 pb-3">
                  {viewUser.profileImg ? (
                    <img src={viewUser.profileImg} alt={viewUser.name} className="h-14 w-14 shrink-0 rounded-full object-cover ring-4 ring-primary-light" />
                  ) : (
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-sidebar text-lg font-bold text-white ring-4 ring-primary-light">
                      {getInitials(viewUser.name)}
                    </span>
                  )}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-lg font-bold text-neutral-900">{viewUser.name}</span>
                    <Badge value={viewUser.status} />
                  </div>
                </div>

                <div>
                  <DetailRow label="Username" value={viewUser.username} />
                  <DetailRow label="Mobile Number" value={viewUser.mobile} />
                  <DetailRow label="Email Address" value={viewUser.email} />
                  <DetailRow label="Date of Birth" value={viewUser.dob} />
                  <DetailRow label="Registered On" value={viewUser.date} last />
                </div>
              </div>

              <div className="rounded-xl border border-line bg-white p-5 shadow-xs">
                <h4 className="text-lg font-bold text-neutral-900">Subscription Details</h4>
                <div className="mt-4 flex items-center justify-between rounded-lg bg-accent-light px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Crown size={20} className="text-primary" />
                    <span className="text-base font-bold text-neutral-900">{viewUser.plan === NO_DATA ? 'No subscription' : viewUser.plan}</span>
                  </div>
                  <span className="text-lg font-extrabold text-neutral-900">{viewUser.planPrice}</span>
                </div>

                {viewUser.plan !== NO_DATA && <>
                <div className="mt-4 grid grid-cols-2 border-b border-line/80 pb-4">
                  <div className="border-r border-line/80 pr-4">
                    <p className="text-xs font-semibold text-neutral-700">Start Date</p>
                    <p className="mt-0.5 text-sm font-medium text-neutral-900">{viewUser.startDate}</p>
                  </div>
                  <div className="pl-4">
                    <p className="text-xs font-semibold text-neutral-700">Expiry Date</p>
                    <p className="mt-0.5 text-sm font-medium text-neutral-900">{viewUser.expiryDate}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  {viewUser.allottedJobs != null && <DetailRow label="Allotted Jobs" value={viewUser.allottedJobs} />}
                  <ProgressBar
                    label="Job Views"
                    remaining={viewUser.viewsRemaining}
                    total={viewUser.unlimitedViews ? 'Unlimited' : viewUser.viewsTotal}
                  />
                  <ProgressBar
                    label="Job Applications"
                    remaining={viewUser.appsRemaining}
                    total={viewUser.unlimitedApply ? 'Unlimited' : viewUser.appsTotal}
                  />
                </div>
                </>}
              </div>
            </div>

            <div className="rounded-xl border border-line bg-white p-4 shadow-xs sm:p-5">
              <div className="mb-4 flex flex-wrap gap-6 border-b border-line">
                {[
                  ['jobs', `Applied Jobs (${viewUser.appliedJobs.length})`],
                  ['payments', 'Payment History'],
                  ['invites', 'Invited People'],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setProfileTab(key)}
                    className={`-mb-px cursor-pointer pb-2.5 text-sm font-bold transition ${
                      profileTab === key
                        ? 'border-b-2 border-primary text-primary'
                        : 'text-neutral-700 hover:text-primary'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {profileTab === 'jobs' && (
                <DataTable
                  rows={viewUser.appliedJobs}
                  columns={[
                    { label: 'Job Title', render: (j) => <b>{j.title}</b> },
                    { label: 'Company', key: 'company' },
                    { label: 'Applied Date', key: 'appliedDate' },
                    {
                      label: 'CV',
                      render: (j) =>
                        j.hasCv ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (j.cvUrl) window.open(j.cvUrl, '_blank', 'noopener,noreferrer');
                              else toast.error('CV unavailable');
                            }}
                            className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-primary hover:underline"
                          >
                            <Download size={15} /> Download
                          </button>
                        ) : (
                          <span className="text-muted">Not Required</span>
                        ),
                    },
                    { label: 'Current Status', render: (j) => <Badge value={j.status} /> },
                  ]}
                />
              )}

              {profileTab === 'payments' && (
                <div className="space-y-3">
                  <DataTable
                    rows={viewUser.paymentHistory}
                    emptyMessage="No payment requests found for this user."
                    columns={[
                      { label: 'Plan', render: (p) => <b>{p.plan}</b> },
                      { label: 'Amount', render: (p) => <b>{p.amount}</b> },
                      { label: 'UTR', key: 'utr' },
                      {
                        label: 'Screenshot',
                        render: (p) =>
                          p.screenshotUrl ? (
                            <a
                              href={p.screenshotUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                            >
                              <ImageIcon size={16} /> View
                            </a>
                          ) : (
                            <span className="text-muted">{NO_DATA}</span>
                          ),
                      },
                      { label: 'Submitted On', key: 'submittedOn' },
                      { label: 'Status', render: (p) => <Badge value={p.status} /> },
                    ]}
                  />
                  <p className="text-xs text-muted sm:text-sm">
                    Showing {viewUser.paymentHistory.length} payment requests
                  </p>
                </div>
              )}

              {profileTab === 'invites' && (
                <DataTable
                  rows={viewUser.invitedPeople}
                  emptyMessage="No invited people yet."
                  columns={[
                    { label: 'S.No.', key: 'id' },
                    {
                      label: 'Contact Name',
                      render: (inv) => (
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-bold text-primary">
                            {getInitials(inv.name)}
                          </span>
                          <b className="whitespace-nowrap">{inv.name}</b>
                        </div>
                      ),
                    },
                    { label: 'Mobile Number', key: 'mobile' },
                    { label: 'Invited On', key: 'invitedOn' },
                  ]}
                />
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        busy={action.pending}
        open={Boolean(confirmUser)}
        onClose={() => setConfirmUser(null)}
        title={confirmUser?.status === 'Active' ? 'Block User Account' : 'Unblock User Account'}
        subtitle="Please confirm this action"
      >
        {confirmUser && (
          <div className="space-y-5">
            <div className="flex flex-col items-center text-center">
              <span
                className={`mb-3 flex h-14 w-14 items-center justify-center rounded-full ring-8 ${
                  confirmUser.status === 'Active'
                    ? 'bg-danger-light text-danger ring-danger-light/40'
                    : 'bg-success-light text-success ring-success-light/40'
                }`}
              >
                <ShieldAlert size={26} />
              </span>
              <p className="text-base font-semibold text-neutral-900">
                {confirmUser.status === 'Active' ? 'Block' : 'Unblock'} {confirmUser.name}?
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
                {confirmUser.status === 'Active'
                  ? 'This user will no longer be able to sign in, apply for jobs, or access their account until unblocked.'
                  : 'This user will regain full access to their account and job applications immediately.'}
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-line bg-page/70 p-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                {getInitials(confirmUser.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-neutral-900">{confirmUser.name}</p>
                <p className="truncate text-xs text-muted">{confirmUser.mobile} • {confirmUser.plan}</p>
              </div>
              <Badge value={confirmUser.status} />
            </div>

            <div className="flex justify-end gap-2.5 border-t border-line/80 pt-4">
              <button
                type="button"
                className="h-10 cursor-pointer rounded-lg border border-line bg-white px-5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-100"
                onClick={() => setConfirmUser(null)}
              >
                Cancel
              </button>
              <ActionButton pending={action.pending} label="Updating…"
                type="button"
                onClick={() => action.run(handleConfirmToggle)}
                className={`h-10 cursor-pointer rounded-lg px-5 text-sm font-semibold text-white shadow-md transition ${
                  confirmUser.status === 'Active'
                    ? 'bg-danger shadow-danger/25 hover:opacity-90'
                    : 'bg-success shadow-success/25 hover:opacity-90'
                }`}
              >
                {confirmUser.status === 'Active' ? 'Yes, Block User' : 'Yes, Unblock User'}
              </ActionButton>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
