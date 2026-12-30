import { COMPANY_LOGOS } from '../assets/logos/companyLogos';

const MOCK_JOBS = [
  ['Flutter Developer', 'Binmo Tech', 'IT & Software', 'Full-Time', '₹6-10 LPA', 48, 'Yes', '31 Jan 2027', 'Active', 'Build cross-platform mobile apps using Flutter and Dart with REST APIs and clean state management.'],
  ['Sales Executive', 'Bright Sales', 'Sales', 'Full-Time', '₹3-5 LPA', 32, 'No', '15 Jan 2027', 'Active', 'Drive B2B and B2C client acquisition, field visits, and monthly sales targets.'],
  ['Accountant', 'FinEdge', 'Banking & Finance', 'Full-Time', '₹4-6 LPA', 26, 'Yes', '10 Jan 2027', 'Inactive', 'Handle GST filing, Tally entries, bank reconciliation, and monthly financial reporting.'],
  ['React Frontend Developer', 'CodeAxis Technologies', 'IT & Software', 'Remote', '₹5-8 LPA', 61, 'Yes', '20 Feb 2027', 'Active', 'Develop responsive React web applications with Tailwind CSS and TanStack Query.'],
  ['Customer Care Associate', 'HelpDesk India', 'Customer Support', 'Full-Time', '₹2.4-3.6 LPA', 74, 'No', '25 Jan 2027', 'Active', 'Resolve customer queries via phone and chat in Hindi and English.'],
  ['Production Supervisor', 'Apex Manufacturing', 'Manufacturing', 'Full-Time', '₹4-5.5 LPA', 19, 'Yes', '18 Feb 2027', 'Active', 'Supervise assembly line operations, quality checks, and shift safety compliance.'],
  ['Mathematics Teacher', 'Bright Future Academy', 'Education', 'Part-Time', '₹3-4.5 LPA', 22, 'Yes', '05 Feb 2027', 'Active', 'Teach secondary-level mathematics and prepare students for board exams.'],
  ['Staff Nurse', 'CarePlus Hospital', 'Healthcare', 'Full-Time', '₹3.5-5 LPA', 41, 'Yes', '28 Feb 2027', 'Active', 'Provide patient care, assist doctors, and maintain ward medical records.'],
  ['Digital Marketing Executive', 'GrowthWave Media', 'Marketing & Digital', 'Remote', '₹3.5-6 LPA', 37, 'Yes', '12 Feb 2027', 'Active', 'Manage Meta/Google ad campaigns, SEO content, and lead generation funnels.'],
  ['Delivery Partner Lead', 'SwiftMove Logistics', 'Logistics & Delivery', 'Contract', '₹2.5-3.8 LPA', 53, 'No', '22 Jan 2027', 'Active', 'Coordinate city delivery routes, rider onboarding, and daily dispatch targets.'],
  ['Hotel Front Desk Executive', 'Royal Residency', 'Hospitality & Hotel', 'Full-Time', '₹2.8-4 LPA', 15, 'No', '14 Feb 2027', 'Inactive', 'Manage guest check-in/check-out, room bookings, and front office hospitality.'],
  ['HR Recruiter', 'TalentBridge Solutions', 'HR & Recruitment', 'Internship', '₹1.8-2.4 LPA', 29, 'Yes', '01 Feb 2027', 'Active', 'Source candidates, screen resumes, and schedule technical/HR interviews.'],
];

export const getJobs = async () =>
  MOCK_JOBS.map(
    ([title, company, category, jobType, salary, applications, cvRequired, lastDate, status, description], i) => ({
      id: i + 1,
      title,
      titleHi: title,
      company,
      companyLogo: COMPANY_LOGOS[company] || '',
      category,
      jobType,
      salary,
      experience: '2-4 Years',
      workingHours: '9:30 AM - 6:30 PM',
      qualification: 'Graduate / B.Tech',
      skills: category === 'IT & Software' ? ['Flutter', 'Dart', 'Firebase'] : ['Communication', 'MS Office'],
      aboutCompany: `${company} builds modern, scalable solutions for growing businesses.`,
      aboutCompanyHi: `${company} बढ़ते व्यवसायों के लिए आधुनिक समाधान तैयार करता है।`,
      responsibilities: 'Deliver daily tasks, collaborate with team members, and maintain quality standards.',
      responsibilitiesHi: 'दैनिक कार्यों को समय पर पूरा करना और टीम के साथ मिलकर गुणवत्ता बनाए रखना।',
      benefits: 'Health insurance, paid leave and performance bonus.',
      benefitsHi: 'हेल्थ इंश्योरेंस, पेड लीव और परफॉर्मेंस बोनस।',
      applications,
      cvRequired,
      postedDate: '20 Dec 2026',
      lastDate,
      status,
      description,
      descriptionHi: description,
    })
  );
