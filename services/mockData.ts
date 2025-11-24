import { Transaction, TransactionType, Bucket, Debt, AllocationEvent, MonthlyMetric } from '../types';

// Initial Mock Data
const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: '1', date: '2023-10-01', vendor: 'Client Payment - Acme Corp', amount: 5000, category: 'Revenue', type: TransactionType.INCOME, status: 'posted' },
  { id: '2', date: '2023-10-02', vendor: 'AWS Web Services', amount: 120.50, category: 'Software', type: TransactionType.EXPENSE, status: 'posted' },
  { id: '3', date: '2023-10-03', vendor: 'WeWork Subscription', amount: 450.00, category: 'Rent', type: TransactionType.EXPENSE, status: 'posted' },
  { id: '4', date: '2023-10-05', vendor: 'Upwork Freelancers', amount: 1200.00, category: 'Contractors', type: TransactionType.EXPENSE, status: 'posted' },
  { id: '5', date: '2023-10-10', vendor: 'Client Payment - Globex', amount: 3500, category: 'Revenue', type: TransactionType.INCOME, status: 'posted' },
  { id: '6', date: '2023-10-12', vendor: 'Uber Trip', amount: 24.50, category: 'Travel', type: TransactionType.EXPENSE, status: 'posted' },
  { id: '7', date: '2023-10-15', vendor: 'Xero Subscription', amount: 30.00, category: 'Software', type: TransactionType.EXPENSE, status: 'posted' },
];

const INITIAL_BUCKETS: Bucket[] = [
  { id: '1', name: 'Profit', percentage: 5, balance: 1250.00, color: '#10b981' }, // Emerald
  { id: '2', name: 'Owner Pay', percentage: 50, balance: 4500.00, color: '#3b82f6' }, // Blue
  { id: '3', name: 'Tax', percentage: 15, balance: 2100.00, color: '#f59e0b' }, // Amber
  { id: '4', name: 'Opex', percentage: 30, balance: 3200.00, color: '#6366f1' }, // Indigo
];

const INITIAL_DEBTS: Debt[] = [
  { id: '1', name: 'Amex Business Gold', balance: 4500, interestRate: 24.99, minPayment: 150 },
  { id: '2', name: 'SBA Loan', balance: 12000, interestRate: 6.5, minPayment: 400 },
  { id: '3', name: 'Equipment Lease', balance: 2200, interestRate: 8.0, minPayment: 100 },
];

// In-memory store (simulating DB)
let transactions = [...INITIAL_TRANSACTIONS];
let buckets = [...INITIAL_BUCKETS];
let debts = [...INITIAL_DEBTS];
let allocationHistory: AllocationEvent[] = [];

export const getTransactions = async (): Promise<Transaction[]> => {
  return new Promise((resolve) => setTimeout(() => resolve([...transactions]), 300));
};

export const addTransaction = async (tx: Transaction) => {
  transactions = [tx, ...transactions];
  return tx;
};

export const getBuckets = async (): Promise<Bucket[]> => {
  return new Promise((resolve) => setTimeout(() => resolve([...buckets]), 300));
};

export const updateBucketBalance = async (id: string, newBalance: number) => {
  buckets = buckets.map(b => b.id === id ? { ...b, balance: newBalance } : b);
  return buckets;
};

export const getDebts = async (): Promise<Debt[]> => {
  return new Promise((resolve) => setTimeout(() => resolve([...debts]), 300));
};

export const runAllocation = async (amount: number): Promise<AllocationEvent> => {
  const breakdown: Record<string, number> = {};
  
  buckets = buckets.map(bucket => {
    const allocAmount = Number((amount * (bucket.percentage / 100)).toFixed(2));
    breakdown[bucket.name] = allocAmount;
    return { ...bucket, balance: bucket.balance + allocAmount };
  });

  const event: AllocationEvent = {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    totalAllocated: amount,
    breakdown
  };
  
  allocationHistory = [event, ...allocationHistory];
  return event;
};

export const getForecastData = (): MonthlyMetric[] => {
  return [
    { month: 'Jul', income: 8000, expenses: 6000, cashflow: 2000 },
    { month: 'Aug', income: 9500, expenses: 6200, cashflow: 3300 },
    { month: 'Sep', income: 7200, expenses: 5800, cashflow: 1400 },
    { month: 'Oct', income: 11000, expenses: 6500, cashflow: 4500 },
    { month: 'Nov (Proj)', income: 10500, expenses: 6300, cashflow: 4200 },
    { month: 'Dec (Proj)', income: 12000, expenses: 7000, cashflow: 5000 },
  ];
};

export const generateRandomTransaction = (): Transaction => {
  const vendors = ['Starbucks', 'Adobe', 'Slack', 'Local Cafe', 'Stripe Payout', 'Consulting Client'];
  const types = [TransactionType.EXPENSE, TransactionType.EXPENSE, TransactionType.EXPENSE, TransactionType.INCOME, TransactionType.INCOME];
  const type = types[Math.floor(Math.random() * types.length)];
  const categories = type === TransactionType.INCOME ? ['Revenue', 'Refund'] : ['Meals', 'Software', 'Office', 'Travel'];
  
  return {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    vendor: vendors[Math.floor(Math.random() * vendors.length)],
    amount: parseFloat((Math.random() * 500).toFixed(2)),
    category: categories[Math.floor(Math.random() * categories.length)],
    type,
    status: 'pending'
  };
};