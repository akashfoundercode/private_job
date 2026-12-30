const MOCK_CATEGORIES = [
  ['IT & Software', 'आईटी और सॉफ्टवेयर', 'laptop', 248, 'Active'],
  ['Sales', 'सेल्स', 'trending', 186, 'Active'],
  ['Customer Support', 'कस्टमर सपोर्ट', 'headphones', 143, 'Active'],
  ['Manufacturing', 'मैन्युफैक्चरिंग', 'factory', 115, 'Active'],
  ['Education', 'शिक्षा', 'graduation', 98, 'Active'],
  ['Banking & Finance', 'बैंकिंग और फाइनेंस', 'landmark', 82, 'Active'],
  ['Healthcare', 'हेल्थकेयर', 'heart', 76, 'Active'],
  ['Marketing & Digital', 'मार्केटिंग और डिजिटल', 'megaphone', 64, 'Active'],
  ['Logistics & Delivery', 'लॉजिस्टिक्स और डिलीवरी', 'truck', 58, 'Active'],
  ['Hospitality & Hotel', 'हॉस्पिटैलिटी और होटल', 'utensils', 45, 'Active'],
  ['Retail & Store', 'रिटेल और स्टोर', 'store', 39, 'Active'],
  ['Real Estate', 'रियल एस्टेट', 'building', 27, 'Inactive'],
  ['HR & Recruitment', 'एचआर और रिक्रूटमेंट', 'users', 34, 'Active'],
  ['Accounting & Tax', 'अकाउंटिंग और टैक्स', 'calculator', 52, 'Active'],
  ['Security & Facility', 'सिक्योरिटी और फैसिलिटी', 'shield', 19, 'Inactive'],
];

export const getCategories = async () =>
  MOCK_CATEGORIES.map(([name, nameHi, icon, totalJobs, status], i) => ({
    id: i + 1,
    name,
    nameHi,
    icon,
    customIcon: '',
    totalJobs,
    status,
  }));
