import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' });
after(() => vite.close());
const load = name => vite.ssrLoadModule('/src/services/' + name + '.js');
const api = (await load('apiClient')).default;
const modules = await load('adminModulesService');
const jobs = await load('jobService');
const users = await load('userService');
const dashboard = await load('dashboardService');
const categories = await load('categoryService');

test('users across pages retain their subscription status and price', async () => {
  api.get = async (_, { page }) => ({
    data: { users: [{ id: page, status: 'blocked', subscription: { status: 'active', plan: { name: 'Basic', price: 0 } } }] },
    pagination: { total_pages: 2 },
  });
  const rows = await users.getUsers();
  assert.deepEqual(rows.map(row => row.id), [1, 2]);
  assert.equal(rows[1].subscriptionStatus, 'Active');
  assert.equal(rows[1].status, 'Blocked');
  assert.equal(rows[1].planPrice, '₹0');
});

test('job details round trip numeric ranges, Hindi skills and category', async () => {
  api.get = async () => ({ data: { job: { id: 4, job_category_id: 32, job_type: 'full_time',
    salary_min: 30000, salary_max: 55000, experience_min: 0, experience_max: 5,
    is_cv_mandatory: 1, required_skills_hi: 'हिन्दी' } } });
  const job = await jobs.getJobById(4);
  assert.equal(job.salary, '₹30,000 – ₹55,000');
  assert.equal(job.jobType, 'Full Time');
  api.patch = async (_, body) => Object.fromEntries(body);
  const saved = await jobs.updateJobApi(4, job);
  assert.equal(saved.salary_max, '55000');
  assert.equal(saved.experience_min, '0');
  assert.equal(saved.job_category_id, '32');
  assert.equal(saved.required_skills_hi, 'हिन्दी');
  assert.deepEqual(await jobs.updateJobStatus(4, 'Inactive'), { status: 'inactive' });
});

test('application CV attachment and job requirement are independent', async () => {
  api.get = async () => ({ data: { application: { cv_url: '/uploads/test.pdf' }, user: { full_name: 'Test' }, job: { is_cv_mandatory: '0' } } });
  const row = await modules.getApplication(3);
  assert.equal(row.name, 'Test');
  assert.equal(row.cvRequired, 'No');
  assert.equal(row.cvFile, 'test.pdf');
});

test('dashboard totals never produce synthetic chart data', async () => {
  api.get = async () => ({ data: { stats: { total_users: 100, total_revenue: 145 } } });
  const result = await dashboard.getDashboardData();
  assert.deepEqual(result.userRegistrations, []);
  assert.deepEqual(result.revenueOverview, []);
});

test('plan flags, payments, policies and support', async () => {
  api.get = async () => ({ data: { plans: [{ plan_id: 12, is_unlimited_view: '0', job_view_limit: 0, is_unlimited_apply: '1' }] } });
  const [plan] = await modules.getPlans();
  assert.equal(plan.viewLimit, '0');
  assert.equal(plan.applyLimit, 'Unlimited');
  api.get = async () => ({ data: { purchase: { amount: 0 }, plan: { name: 'Basic' } } });
  assert.equal((await modules.getPayment(7)).plan, 'Basic');
  api.get = async () => ({ data: [{ id: 2, title_hi: 'शीर्षक' }] });
  assert.equal((await modules.getPolicies())[0].titleHi, 'शीर्षक');
  api.get = async () => ({ data: { support: { whatsapp_number: '123' } } });
  assert.equal((await modules.getSupportSettings()).whatsappNumber, '123');
});

test('list wrappers and malformed responses', async () => {
  for (const read of [categories.getCategories, modules.getPeople, modules.getNotifications, modules.getPayments, modules.getSliders, modules.getApplications, jobs.getJobs]) {
    api.get = async () => ({ data: { rows: [{ id: 17 }] } });
    assert.equal((await read())[0].id, 17);
    api.get = async () => ({ data: {} });
    await assert.rejects(read(), /Unexpected response/);
  }
});

test('missing record IDs cannot turn into row numbers for updates', async () => {
  api.get = async () => ({ data: [{ title_en: 'Example' }] });
  await assert.rejects(jobs.getJobs(), /Missing record ID/);
});

test('public API wrappers for categories, support and policies', async () => {
  api.get = async () => ({ categories: [{ id: 27, name: 'Tech', name_hi: 'टेक', logo: '/uploads/tech.png' }] });
  const [category] = await categories.getCategories();
  assert.equal(category.nameHi, 'टेक');
  assert.equal(new URL(category.customIcon).pathname, '/uploads/tech.png');
  api.get = async () => ({ support: { telegram_link: 'https://t.me/example', whatsapp_number: '123' } });
  assert.equal((await modules.getSupportSettings()).whatsappNumber, '123');
  api.get = async () => ({ policies: [{ id: 2, title: 'Privacy', slug: 'privacy' }] });
  assert.equal((await modules.getPolicies())[0].title, 'Privacy');
});

test('admin list fields match live wrappers and link records by ID', async () => {
  api.get = async (_, params) => {
    assert.equal(params.limit, 10);
    return { applications: [{ id: 9, job: { id: 44, company_name: 'Example' }, applied_by: { user_id: 23 } }] };
  };
  const [app] = await modules.getApplications();
  assert.equal(app.jobId, 44);
  assert.equal(app.userId, 23);
  assert.equal(app.company, 'Example');
  api.get = async () => ({ notifications: [{ id: 1, recipients: 4, read_count: 0 }] });
  const [notification] = await modules.getNotifications();
  assert.equal(notification.totalUsers, 4);
  assert.equal(notification.readCount, 0);
  api.get = async () => ({ purchases: [{ id: 4, user_full_name: 'Test', verified_at: '2026-12-12', amount: 325, status: 'approved' }] });
  const payments = await modules.getPayments();
  assert.equal(payments[0].user, 'Test');
  assert.equal(dashboard.monthlySeries([...payments, { ...payments[0], status: 'Rejected' }], 'revenue')[0].revenue, 325);
  api.get = async () => ({ recent_applications: [{ applicant: 'Example' }] });
  assert.equal((await dashboard.getDashboardData()).recentApplications[0].name, 'Example');
});

test('admin user detail supplies contacts and applied job company', async () => {
  api.get = async () => ({
    personal_information: { id: 3 },
    applied_jobs: { total: 1, items: [{ id: 4, job: { company_name: 'Example' } }] },
    added_people: { total: 1, items: [{ id: 17, name: 'Contact' }] },
  });
  assert.equal((await users.getUserById(3)).appliedJobs[0].company, 'Example');
  const [invite] = await users.getInvites([{ id: 3, name: 'Owner' }]);
  assert.equal(invite.invitedBy, 'Owner');
  assert.equal(invite.contactName, 'Contact');
});

test('password change validates input and uses the documented body and replacement token', async t => {
  const { changePassword } = await load('authService');
  const stored = new Map();
  globalThis.localStorage = { setItem: (key, value) => stored.set(key, value) };
  t.after(() => { delete globalThis.localStorage; });
  const post = t.mock.method(api, 'post', async () => ({ token: 'replacement' }));
  const values = { current: 'previous', next: 'updated', confirm: 'updated' };
  await assert.rejects(changePassword({ ...values, confirm: 'different' }), /match/);
  await assert.rejects(changePassword({ ...values, current: 'updated' }), /different/);
  await assert.rejects(changePassword({ ...values, current: '' }), /three/);
  assert.equal(post.mock.callCount(), 0);
  await changePassword(values);
  assert.deepEqual(post.mock.calls[0].arguments, ['/api/users/change-password', {
    current_password: 'previous', new_password: 'updated', confirm_password: 'updated',
  }]);
  assert.equal(stored.get('adminToken'), 'replacement');
  post.mock.mockImplementation(async () => { throw new Error('Incorrect password'); });
  await assert.rejects(changePassword(values), /Incorrect password/);
  assert.equal(stored.get('adminToken'), 'replacement');
});

test('pending action blocks double submits and releases the lock after failure', async () => {
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { default: usePendingAction } = await vite.ssrLoadModule('/src/hooks/usePendingAction.js');
  let action;
  function Harness() {
    action = usePendingAction();
    return null;
  }
  renderToStaticMarkup(createElement(Harness));
  let rejectRequest;
  let calls = 0;
  const submit = action.submit(() => {
    calls++;
    return new Promise((_, reject) => { rejectRequest = reject; });
  });
  const event = { preventDefault() {} };
  const request = submit(event);
  await submit(event);
  assert.equal(calls, 1);
  rejectRequest(new Error('Save failed'));
  await assert.rejects(request, /Save failed/);
  assert.equal(await action.run(async () => 'retried'), 'retried');
});

test('pending buttons show a spinner and action text until completion', async () => {
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { default: Button } = await vite.ssrLoadModule('/src/components/ActionButton.jsx');
  const render = pending => renderToStaticMarkup(createElement(Button, { pending, label: 'Sending…' }, 'Send'));
  const busy = render(true);
  assert.match(busy, /disabled/);
  assert.match(busy, /animate-spin/);
  assert.match(busy, /Sending…/);
  assert.doesNotMatch(render(false), /disabled|animate-spin|Sending…/);
});

test('payment review maps purchase details and checks the requested ID', async t => {
  const get = t.mock.method(api, 'get', async () => ({ purchase: {
    id: 41, user_full_name: 'Example', user_mobile: '123', plan_name: 'Monthly',
    amount: 199, utr_number: '001234', payment_screenshot: '/uploads/proof.png',
    status: 'pending', created_at: '2026-12-15T09:10:00Z',
  } }));
  const details = await modules.getPayment('41');
  assert.equal(get.mock.calls[0].arguments[0], '/api/admin/subscription-purchases/41');
  assert.equal(details.status, 'Pending');
  assert.equal(details.utr, '001234');
  assert.equal(details.amount, '₹199');
  assert.equal(new URL(details.screenshotUrl).pathname, '/uploads/proof.png');
  assert.match(details.submittedAt, /2026/);
  await assert.rejects(modules.getPayment(42), /mismatch/);
  await assert.rejects(modules.getPayment('invalid'), /Invalid payment ID/);
});

test('payment PATCH follows the collection and requires a reason for rejection', async t => {
  const patch = t.mock.method(api, 'patch', async () => ({ success: true }));
  await assert.rejects(modules.updatePaymentStatusApi(41, 'rejected', '  '), /reason/);
  await assert.rejects(modules.updatePaymentStatusApi(41, 'pending'), /status/);
  assert.equal(patch.mock.callCount(), 0);
  await modules.updatePaymentStatusApi(41, 'approved');
  await modules.updatePaymentStatusApi(42, 'rejected', '  UTR not found  ');
  assert.deepEqual(patch.mock.calls.map(call => call.arguments), [
    ['/api/admin/subscription-purchases/41', { status: 'approved', admin_note: 'Payment verified' }],
    ['/api/admin/subscription-purchases/42', { status: 'rejected', admin_note: 'UTR not found' }],
  ]);
  patch.mock.mockImplementation(async () => ({ error: 'Already reviewed' }));
  await assert.rejects(modules.updatePaymentStatusApi(41, 'approved'), /Already reviewed/);
});

test('payment settings load, preserve existing QR and send a selected file', async t => {
  const settings = await load('paymentSettingsService');
  const path = '/api/admin/payment-settings';
  const get = t.mock.method(api, 'get', async () => ({
    payment_settings: { upi_id: 'example@test', qr_code: '/uploads/qr.png', payment_instructions: 'Example' },
  }));
  const current = await settings.getPaymentSettings();
  assert.equal(get.mock.calls[0].arguments[0], path);
  assert.equal(new URL(current.qrUrl).pathname, '/uploads/qr.png');
  const put = t.mock.method(api, 'put', async () => ({ success: true }));
  await settings.updatePaymentSettings(current);
  const [endpoint, body, multipart] = put.mock.calls[0].arguments;
  assert.equal(endpoint, path);
  assert.equal(multipart, true);
  assert.deepEqual(Object.fromEntries(body), { upi_id: 'example@test', payment_instruction: 'Example' });
  const qrFile = new File(['example'], 'new.png', { type: 'image/png' });
  await settings.updatePaymentSettings({ ...current, qrFile });
  const upload = put.mock.calls[1].arguments[1];
  assert.deepEqual([...upload.keys()], ['upi_id', 'payment_instruction', 'qr_code']);
  assert.equal(upload.get('upi_id'), 'example@test');
  assert.equal(upload.get('qr_code').name, 'new.png');
  get.mock.mockImplementation(async () => ({ error: 'Not found' }));
  await assert.rejects(settings.getPaymentSettings(), /Unexpected/);
});

test('payment settings accept the live payment wrapper and missing QR', async t => {
  const settings = await load('paymentSettingsService');
  const fields = { upi_id: 'example@test', qr_code: null, payment_instruction: 'Enter UTR' };
  const get = t.mock.method(api, 'get', async () => ({ payment: fields }));
  const current = await settings.getPaymentSettings();
  assert.deepEqual(current, { upiId: 'example@test', qrUrl: '', instructions: 'Enter UTR' });
  get.mock.mockImplementation(async () => ({ ...fields, qr_code: '' }));
  assert.deepEqual(await settings.getPaymentSettings(), current);
  const put = t.mock.method(api, 'put', async () => ({ success: true }));
  await settings.updatePaymentSettings({ ...current, instructions: 'Updated' });
  assert.deepEqual(Object.fromEntries(put.mock.calls[0].arguments[1]), {
    upi_id: 'example@test', payment_instruction: 'Updated',
  });
});

test('linked jobs block category deletion before a DELETE request', async t => {
  const remove = t.mock.method(api, 'delete', async () => ({}));
  const category = { id: 7, name: 'Sales' };
  await assert.rejects(categories.deleteCategoryApi({ ...category, totalJobs: 1 }), /1 job\. Move this job/);
  await assert.rejects(categories.deleteCategoryApi({ ...category, totalJobs: '3' }), /3 jobs\. Move these jobs/);
  await assert.rejects(categories.deleteCategoryApi(category), /could not be verified/);
  assert.equal(remove.mock.callCount(), 0);
  await categories.deleteCategoryApi({ ...category, totalJobs: 0 });
  assert.deepEqual(remove.mock.calls[0].arguments, ['/api/admin/job-categories/7']);
});

test('Vercel sends API requests through its rewrite and keeps asset links on the backend', async () => {
  const { readFileSync } = await import('node:fs');
  const { rewrites } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url)));
  assert.equal(rewrites[0].source, '/api/:path*');
  assert.equal(rewrites[0].destination, 'https://privatejob.riderpe.com/api/:path*');
  assert.equal(rewrites.at(-1).destination, '/index.html');
  const { default: client, resolveAssetUrl } = await vite.ssrLoadModule('/src/services/apiClient.js?vercel');
  const original = { location: globalThis.location, localStorage: globalThis.localStorage, fetch: globalThis.fetch };
  const origin = 'https://private-job-rix8.vercel.app';
  const calls = [];
  try {
    globalThis.location = new URL(origin + '/login');
    globalThis.localStorage = { getItem: () => 'test-only' };
    globalThis.fetch = async (url, options) => {
      calls.push({ url, ...options });
      return Response.json({ success: true });
    };
    await client.post('/api/admin/auth/login', { username: 'example' });
    await client.get('/api/admin/users', { page: 2, limit: 10 });
    const upload = new FormData();
    await client.put('/api/admin/payment-settings', upload, true);
    assert.equal(calls[0].url, origin + '/api/admin/auth/login');
    assert.equal(calls[1].url, origin + '/api/admin/users?page=2&limit=10');
    assert.equal(calls[1].headers.Authorization, 'Bearer test-only');
    assert.equal(calls[2].body, upload);
    assert.equal(calls[2].url, origin + '/api/admin/payment-settings');
    assert.equal(calls[2].headers['Content-Type'], undefined);
    assert.notEqual(new URL(resolveAssetUrl('/uploads/example.png')).origin, origin);
    globalThis.location = new URL('http://localhost:5173');
    await client.get('/api/admin/dashboard');
    assert.equal(new URL(calls[3].url).origin, new URL(resolveAssetUrl('/uploads/example.png')).origin);
  } finally {
    Object.assign(globalThis, original);
  }
});
