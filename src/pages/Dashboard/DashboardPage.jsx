import { Link } from 'react-router-dom';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, Briefcase, FileText, Crown, Wallet, Coins } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/DataTable';
import Badge from '../../components/Badge';
import { ROUTES } from '../../constants/routes';
import { formatNumber } from '../../utils/formatters';

const stats = [
  ['Total Users', '12,480', Users],
  ['Total Jobs', '1,245', Briefcase],
  ['Total Applications', '8,640', FileText],
  ['Active Subscriptions', '3,250', Crown],
  ['Pending Payments', '24', Wallet],
  ['Total Revenue', '₹6,48,750', Coins],
];

const data = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => ({
  m,
  users: [1000, 1300, 1580, 1900, 2250, 2720][i],
  revenue: [75000, 100000, 125000, 150000, 194000, 225000][i],
}));

const apps = [
  ['Rahul Kumar', 'Flutter Developer', 'Shortlisted'],
  ['Priya Singh', 'Sales Executive', 'Under Review'],
  ['Amit Verma', 'Accountant', 'Applied'],
].map(([name, job, status], id) => ({ id, name, job, status }));

const pays = [
  ['Neha Sharma', 'Monthly', '₹99'],
  ['Ravi Gupta', 'Yearly', '₹499'],
  ['Anjali Das', '3 Months', '₹199'],
].map(([name, plan, amount], id) => ({ id, name, plan, amount }));

const Panel = ({ title, action, children }) => (
  <section className="card min-w-0">
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="text-lg font-bold tracking-tight text-neutral-900 sm:text-xl">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

const chart = (Chart, series) => (
  <div className="h-[200px] w-full min-w-0 sm:h-[220px]">
    <ResponsiveContainer width="100%" height="100%">
      <Chart data={data}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="m" tick={{ fontSize: 12 }} />
        <YAxis width={54} tick={{ fontSize: 12 }} tickFormatter={formatNumber} />
        <Tooltip />
        {series}
      </Chart>
    </ResponsiveContainer>
  </div>
);

export default function DashboardPage() {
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
          {chart(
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
          {chart(BarChart, <Bar dataKey="revenue" fill="var(--color-accent)" />)}
        </Panel>
        <Panel
          title="Recent Job Applications"
          action={<Link to={ROUTES.APPLICATIONS} className="text-xs font-semibold text-primary hover:underline sm:text-sm">View All →</Link>}
        >
          <DataTable
            rows={apps}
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
            columns={[
              { label: 'User', key: 'name' },
              { label: 'Plan', key: 'plan' },
              { label: 'Amount', key: 'amount' },
              {
                label: 'Action',
                render: (r) => (
                  <button
                    type="button"
                    onClick={() => toast(`Reviewing payment for ${r.name} (${r.amount})`)}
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
