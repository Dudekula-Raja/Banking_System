import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getLoanById, getTransactionsByLoanId, getLoans, getCustomerById } from "@/lib/storage";
import { formatDate } from "@/lib/utils";

export function LoanLedger() {
  const [selectedLoanId, setSelectedLoanId] = useState("");
  const [selectedLoan, setSelectedLoan] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);

  const loans = getLoans();

  const handleLoanSelect = (loanId: string) => {
    setSelectedLoanId(loanId);
    const loan = getLoanById(loanId);
    const loanTransactions = getTransactionsByLoanId(loanId);
    
    setSelectedLoan(loan);
    setTransactions(loanTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString()}`;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Loan Ledger</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="w-full max-w-md">
              <Select value={selectedLoanId} onValueChange={handleLoanSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select loan to view ledger" />
                </SelectTrigger>
                <SelectContent>
                  {loans.map((loan) => {
                    const customer = getCustomerById(loan.customerId);
                    return (
                      <SelectItem key={loan.id} value={loan.id}>
                        {loan.id} - {customer?.name} - {formatCurrency(loan.principal)}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            {selectedLoan && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Balance Amount</div>
                    <div className="text-2xl font-bold text-destructive">
                      {formatCurrency(selectedLoan.remainingAmount)}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Monthly EMI</div>
                    <div className="text-2xl font-bold">
                      {formatCurrency(selectedLoan.monthlyEmi)}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">EMIs Left</div>
                    <div className="text-2xl font-bold text-primary">
                      {selectedLoan.remainingEmis}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Amount Paid</div>
                    <div className="text-2xl font-bold text-success">
                      {formatCurrency(selectedLoan.amountPaid)}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {transactions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Balance After</TableHead>
                  <TableHead>Description</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>{formatDate(transaction.date)}</TableCell>
                    <TableCell className="font-mono text-sm">{transaction.id}</TableCell>
                    <TableCell>
                      <Badge variant={transaction.type === 'emi' ? 'default' : 'secondary'}>
                        {transaction.type.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(transaction.amount)}
                    </TableCell>
                    <TableCell>{formatCurrency(transaction.balanceAfter)}</TableCell>
                    <TableCell>{transaction.description}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {selectedLoanId && transactions.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">No transactions found for this loan.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}