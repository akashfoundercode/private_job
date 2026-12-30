export const formatCurrency = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

export const formatNumber = (value) => Number(value).toLocaleString('en-IN');
