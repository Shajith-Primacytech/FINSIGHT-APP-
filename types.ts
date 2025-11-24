export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export interface Transaction {
  id: string;
  date: string; // ISO date string
  vendor: string;
  amount: number;
  category: string;
  type: TransactionType;
  status: 'pending' | 'posted';
}

export interface Bucket {
  id: string;
  name: string;
  percentage: number; // 0-100
  balance: number;
  color: string;
}

export interface Debt {
  id: string;
  name: string;
  balance: number;
  interestRate: number;
  minPayment: number;
  priorityScore?: number; // AI generated
  aiRationale?: string;
}

export interface AllocationEvent {
  id: string;
  date: string;
  totalAllocated: number;
  breakdown: Record<string, number>; // Bucket Name -> Amount
}

export interface AiInsight {
  type: 'digest' | 'risk' | 'action';
  title: string;
  content: string;
  severity?: 'low' | 'medium' | 'high';
}

export interface MonthlyMetric {
  month: string;
  income: number;
  expenses: number;
  cashflow: number;
}