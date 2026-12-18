export const CATEGORIES = {
  expense: ['Food', 'Shopping', 'Transportation', 'Entertainment', 'Healthcare', 'Education', 'Bills', 'Travel', 'Other'],
  income: ['Salary', 'Freelancing', 'Business', 'Investments', 'Other'],
};
export const PAYMENT_METHODS = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Other'];
export const rupees = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);
export const day = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const today = () => new Date().toLocaleDateString('en-CA');
