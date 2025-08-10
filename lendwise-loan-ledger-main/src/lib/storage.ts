import { Loan, Transaction, Customer } from "@/types/loan";

const STORAGE_KEYS = {
  LOANS: 'lendwise_loans',
  TRANSACTIONS: 'lendwise_transactions',
  CUSTOMERS: 'lendwise_customers',
};

// Loans Storage
export function getLoans(): Loan[] {
  const data = localStorage.getItem(STORAGE_KEYS.LOANS);
  return data ? JSON.parse(data).map((loan: any) => ({
    ...loan,
    createdAt: new Date(loan.createdAt)
  })) : [];
}

export function saveLoan(loan: Loan): void {
  const loans = getLoans();
  const existingIndex = loans.findIndex(l => l.id === loan.id);
  
  if (existingIndex >= 0) {
    loans[existingIndex] = loan;
  } else {
    loans.push(loan);
  }
  
  localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(loans));
}

export function getLoanById(id: string): Loan | null {
  const loans = getLoans();
  return loans.find(loan => loan.id === id) || null;
}

export function getLoansByCustomerId(customerId: string): Loan[] {
  const loans = getLoans();
  return loans.filter(loan => loan.customerId === customerId);
}

// Transactions Storage
export function getTransactions(): Transaction[] {
  const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
  return data ? JSON.parse(data).map((transaction: any) => ({
    ...transaction,
    date: new Date(transaction.date)
  })) : [];
}

export function saveTransaction(transaction: Transaction): void {
  const transactions = getTransactions();
  transactions.push(transaction);
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
}

export function getTransactionsByLoanId(loanId: string): Transaction[] {
  const transactions = getTransactions();
  return transactions.filter(transaction => transaction.loanId === loanId);
}

// Customers Storage
export function getCustomers(): Customer[] {
  const data = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
  return data ? JSON.parse(data) : [];
}

export function saveCustomer(customer: Customer): void {
  const customers = getCustomers();
  const existingIndex = customers.findIndex(c => c.id === customer.id);
  
  if (existingIndex >= 0) {
    customers[existingIndex] = customer;
  } else {
    customers.push(customer);
  }
  
  localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
}

export function getCustomerById(id: string): Customer | null {
  const customers = getCustomers();
  return customers.find(customer => customer.id === id) || null;
}

// Initialize with sample data if empty
export function initializeSampleData(): void {
  if (getCustomers().length === 0) {
    const sampleCustomers: Customer[] = [
      { id: 'CUST001', name: 'John Doe', email: 'john@example.com', phone: '+1234567890' },
      { id: 'CUST002', name: 'Jane Smith', email: 'jane@example.com', phone: '+1234567891' },
      { id: 'CUST003', name: 'Bob Johnson', email: 'bob@example.com', phone: '+1234567892' },
    ];
    
    sampleCustomers.forEach(saveCustomer);
  }
}