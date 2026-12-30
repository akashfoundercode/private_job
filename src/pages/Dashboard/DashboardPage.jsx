import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, Briefcase, FileText, Crown, Wallet, Coins } from 'lucide-react';
import DataTable from '../../components/DataTable';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import { ROUTES } from '../../constants/routes';
import useUsers from '../../hooks/useUsers';
import { getDashboardData, monthlySeries } from '../../services/dashboardService';
import { getPayments } from '../../services/adminModulesService';
import { formatNumber, NO_DATA } from '../../utils/formatters';

const Panel = ({ title, action, children }) => (
  <section className="card min-w-0">
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="text-lg font-bold tracking-tight text-neutral-900 sm:text-xl">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

export default function DashboardPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardData,
    retry: false,
  });
  const { users } = useUsers();
  const { data: payments = [] } = useQuery({
    queryKey: ['payments'],
    queryFn: () => getPayments(),
    retry: false,
  });

  if (isLoading) return <Loader label="Loading dashboard…" />;

  const stats = [
    ['Total Users', isError ? NO_DATA : data?.totalUsers ?? NO_DATA, Users],
    ['Total Jobs', isError ? NO_DATA : data?.totalJobs ?? NO_DATA, Briefcase],
    ['Total Applications', isError ? NO_DATA : data?.totalApplications ?? NO_DATA, FileText],
    ['Active Subscriptions', isError ? NO_DATA : data?.activeSubscriptions ?? NO_DATA, Crown],
    ['Pending Payments', isError ? NO_DATA : data?.pendingPayments ?? NO_DATA, Wallet],
    ['Total Revenue', isError ? NO_DATA : data?.totalRevenue ?? NO_DATA, Coins],
  ];

  const userChartData = data?.userRegistrations?.length ? data.userRegistrations : monthlySeries(users, 'users');
  const revenueChartData = data?.revenueOverview?.length ? data.revenueOverview : monthlySeries(payments, 'revenue');
  const apps = data?.recentApplications ?? [];
  const pays = data?.pendingPaymentsList?.length
    ? data.pendingPaymentsList
    : payments.filter(p => p.status === 'Pending').slice(0, 5).map((p) => ({ id: p.id, name: p.user, plan: p.plan, amount: p.amount }));

  const renderChart = (rows, Chart, series) => {
    if (!rows.length) {
      return <div className="flex h-[200px] items-center justify-center text-sm text-muted sm:h-[220px]">No data</div>;
    }
    return (
      <div className="h-[200px] w-full min-w-0 sm:h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <Chart data={rows}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="m" tick={{ fontSize: 12 }} />
            <YAxis width={54} tick={{ fontSize: 12 }} tickFormatter={formatNumber} />
            <Tooltip />
            {series}
          </Chart>
        </ResponsiveContainer>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {stats.map(([label, value, Icon], i) => (
          <div key={label} className="card flex items-center gap-3.5 sm:gap-5">
            <span className={`shrink-0 rounded-lg p-3 text-primary sm:p-4 ${i % 2 ? 'bg-accent-light' : 'bg-primary-light'}`}>
              <Icon className="h-6 w-6 sm:h-7 sm:w-7" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold uppercase tracking-wide text-muted sm:text-sm">{label}</p>
              <p className="truncate text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">{value}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="User Registrations">
          {renderChart(
            userChartData,
            AreaChart,
            <>
              <defs>
                <linearGradient id="usersFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="var(--color-primary-light)" stopOpacity={0.75} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="users"
                baseValue={0}
                stroke="var(--color-primary)"
                fill="url(#usersFill)"
                fillOpacity={1}
                strokeWidth={2.5}
                dot={{ r: 4, fill: 'var(--color-primary)' }}
                activeDot={{ r: 6 }}
              />
            </>
          )}
        </Panel>
        <Panel title="Revenue Overview">
          {renderChart(revenueChartData, BarChart, <Bar dataKey="revenue" fill="var(--color-accent)" />)}
        </Panel>
        <Panel
          title="Recent Job Applications"
          action={<Link to={ROUTES.APPLICATIONS} className="text-xs font-semibold text-primary hover:underline sm:text-sm">View All →</Link>}
        >
          <DataTable
            rows={apps}
            emptyMessage="No data"
            columns={[
              { label: 'Applicant', key: 'name' },
              { label: 'Job Title', key: 'job' },
              { label: 'Status', render: (r) => <Badge value={r.status} /> },
            ]}
          />
        </Panel>
        <Panel
          title="Pending Payment Requests"
          action={<Link to={ROUTES.PAYMENTS} className="text-xs font-semibold text-primary hover:underline sm:text-sm">View All →</Link>}
        >
          <DataTable
            rows={pays}
            emptyMessage="No data"
            columns={[
              { label: 'User', key: 'name' },
              { label: 'Plan', key: 'plan' },
              { label: 'Amount', key: 'amount' },
              {
                label: 'Action',
                render: (r) => (
                  <button
                    type="button"
                    onClick={() => navigate(`${ROUTES.PAYMENTS}?review=${r.id}`)}
                    className="cursor-pointer rounded-md border border-primary bg-white px-3 py-1 text-xs font-semibold text-primary transition hover:bg-primary-light"
                  >
                    Review
                  </button>
                ),
              },
            ]}
          />
        </Panel>
      </div>
    </div>
  );
}
