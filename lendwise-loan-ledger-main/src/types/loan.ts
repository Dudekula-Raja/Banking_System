export interface Loan {
  id: string;
  customerId: string;
  principal: number;
  period: number; // in years
  interestRate: number; // percentage
  totalInterest: number;
  totalAmount: number;
  monthlyEmi: number;
  amountPaid: number;
  remainingAmount: number;
  emisPaid: number;
  remainingEmis: number;
  createdAt: Date;
  status: 'active' | 'completed';
}

export interface Transaction {
  id: string;
  loanId: string;
  type: 'emi' | 'lumpsum';
  amount: number;
  date: Date;
  balanceAfter: number;
  description: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface LoanCalculation {
  totalInterest: number;
  totalAmount: number;
  monthlyEmi: number;
  totalEmis: number;
}