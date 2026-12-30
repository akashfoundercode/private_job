const PLAN_META = {
  Free: { price: '₹0', expiry: 'Lifetime', viewsTotal: 5, appsTotal: 3 },
  Monthly: { price: '₹99', expiry: '28 Jan 2027', viewsTotal: 20, appsTotal: 10 },
  '3 Months': { price: '₹199', expiry: '29 Mar 2027', viewsTotal: 50, appsTotal: 25 },
  Yearly: { price: '₹499', expiry: '29 Dec 2027', viewsTotal: 200, appsTotal: 100 },
};

const SAMPLE_APPLIED_JOBS = [
  { id: 1, title: 'Flutter Developer', company: 'Binmo Tech', appliedDate: '29 Dec 2026', hasCv: true, status: 'Shortlisted' },
  { id: 2, title: 'Mobile App Developer', company: 'TechNova Solutions', appliedDate: '29 Dec 2026', hasCv: true, status: 'Interview Scheduled' },
  { id: 3, title: 'React Developer', company: 'CodeAxis Technologies', appliedDate: '29 Dec 2026', hasCv: false, status: 'Under Review' },
  { id: 4, title: 'Android Developer', company: 'Founder Codes', appliedDate: '29 Dec 2026', hasCv: true, status: 'Applied' },
  { id: 5, title: 'UI Developer', company: 'Pixel Labs', appliedDate: '29 Dec 2026', hasCv: false, status: 'Applied' },
];

const MOCK_USERS = [
  ['Rahul Kumar', '98XXXX3210', 'Monthly', 5, 'Active', '15 Aug 1998'],
  ['Priya Singh', '87XXXX4512', 'Free', 2, 'Active', '22 Mar 1999'],
  ['Amit Verma', '99XXXX6734', 'Yearly', 12, 'Active', '10 Nov 1996'],
  ['Neha Sharma', '76XXXX1290', 'Free', 1, 'Blocked', '04 Jul 2000'],
  ['Ravi Gupta', '88XXXX2456', '3 Months', 8, 'Active', '19 Jan 1997'],
  ['Anjali Das', '91XXXX1345', 'Monthly', 4, 'Active', '27 Sep 1998'],
  ['Karan Shah', '97XXXX8123', 'Free', 0, 'Blocked', '11 Feb 2001'],
  ['Sneha Roy', '86XXXX5678', 'Yearly', 6, 'Active', '08 Dec 1997'],
  ['Vikram Joshi', '95XXXX4321', 'Monthly', 3, 'Active', '14 May 1999'],
  ['Pooja Patel', '94XXXX7890', 'Free', 1, 'Active', '30 Oct 2000'],
  ['Arjun Nair', '93XXXX1122', '3 Months', 7, 'Active', '06 Jun 1996'],
  ['Meera Reddy', '92XXXX3344', 'Yearly', 9, 'Blocked', '21 Apr 1998'],
];

export const getUsers = async () =>
  MOCK_USERS.map(([name, mobile, plan, jobs, status, dob], i) => {
    const meta = PLAN_META[plan];
    const regDate = `${29 - i} Dec 2026`;
    const appliedJobs = SAMPLE_APPLIED_JOBS.slice(0, Math.max(1, Math.min(jobs || 2, SAMPLE_APPLIED_JOBS.length)));

    return {
      id: i + 1,
      name,
      username: name.toLowerCase().replace(/\s+/g, ''),
      mobile,
      email: `${name.split(' ')[0].toLowerCase()}@example.com`,
      dob,
      plan,
      planPrice: meta.price,
      startDate: regDate,
      expiryDate: meta.expiry,
      viewsRemaining: Math.max(1, meta.viewsTotal - (jobs + 3)),
      viewsTotal: meta.viewsTotal,
      appsRemaining: Math.max(0, meta.appsTotal - jobs),
      appsTotal: meta.appsTotal,
      jobs,
      date: regDate,
      status,
      appliedJobs,
      paymentHistory: [
        { id: 1, plan: `${plan} Plan`, amount: meta.price, utr: `6294827160${35 + i}`, submittedOn: regDate, status: 'Approved' },
        { id: 2, plan: `${plan} Plan`, amount: meta.price, utr: `6294827160${53 + i}`, submittedOn: regDate, status: 'Rejected' },
      ],
      invitedPeople: [
        { id: 1, name: 'Priya Singh', mobile: '87XXXX4512', invitedOn: '30 Dec 2026' },
      ],
    };
  });
