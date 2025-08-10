import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getLoansByCustomerId, getCustomers, getCustomerById } from "@/lib/storage";

export function AccountOverview() {
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [customerLoans, setCustomerLoans] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

  const customers = getCustomers();

  const handleCustomerSelect = (customerId: string) => {
    setSelectedCustomerId(customerId);
    const loans = getLoansByCustomerId(customerId);
    const customer = getCustomerById(customerId);
    
    setCustomerLoans(loans);
    setSelectedCustomer(customer);
  };

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString()}`;

  const calculateTotals = () => {
    return customerLoans.reduce(
      (acc, loan) => ({
        totalPrincipal: acc.totalPrincipal + loan.principal,
        totalAmount: acc.totalAmount + loan.totalAmount,
        totalInterest: acc.totalInterest + loan.totalInterest,
        totalPaid: acc.totalPaid + loan.amountPaid,
        totalRemaining: acc.totalRemaining + loan.remainingAmount,
      }),
      {
        totalPrincipal: 0,
        totalAmount: 0,
        totalInterest: 0,
        totalPaid: 0,
        totalRemaining: 0,
      }
    );
  };

  const totals = customerLoans.length > 0 ? calculateTotals() : null;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Account Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="w-full max-w-md">
              <Select value={selectedCustomerId} onValueChange={handleCustomerSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select customer to view loans" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name} ({customer.id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedCustomer && (
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">Customer Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Name:</span>
                    <div className="font-medium">{selectedCustomer.name}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Email:</span>
                    <div className="font-medium">{selectedCustomer.email}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Phone:</span>
                    <div className="font-medium">{selectedCustomer.phone}</div>
                  </div>
                </div>
              </div>
            )}

            {totals && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Total Principal</div>
                    <div className="text-xl font-bold">
                      {formatCurrency(totals.totalPrincipal)}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Total Amount</div>
                    <div className="text-xl font-bold">
                      {formatCurrency(totals.totalAmount)}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Total Interest</div>
                    <div className="text-xl font-bold text-warning">
                      {formatCurrency(totals.totalInterest)}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Amount Paid</div>
                    <div className="text-xl font-bold text-success">
                      {formatCurrency(totals.totalPaid)}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Amount Remaining</div>
                    <div className="text-xl font-bold text-destructive">
                      {formatCurrency(totals.totalRemaining)}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {customerLoans.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Loan Details</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Loan ID</TableHead>
                  <TableHead>Principal</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>EMI Amount</TableHead>
                  <TableHead>Interest</TableHead>
                  <TableHead>Amount Paid</TableHead>
                  <TableHead>EMIs Left</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customerLoans.map((loan) => {
                  const progressPercentage = (loan.amountPaid / loan.totalAmount) * 100;
                  
                  return (
                    <TableRow key={loan.id}>
                      <TableCell className="font-mono text-sm">{loan.id}</TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(loan.principal)}
                      </TableCell>
                      <TableCell>{formatCurrency(loan.totalAmount)}</TableCell>
                      <TableCell>{formatCurrency(loan.monthlyEmi)}</TableCell>
                      <TableCell>{formatCurrency(loan.totalInterest)}</TableCell>
                      <TableCell className="text-success">
                        {formatCurrency(loan.amountPaid)}
                      </TableCell>
                      <TableCell>{loan.remainingEmis}</TableCell>
                      <TableCell className="w-32">
                        <div className="space-y-1">
                          <Progress value={progressPercentage} className="h-2" />
                          <div className="text-xs text-muted-foreground">
                            {progressPercentage.toFixed(1)}%
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={loan.status === 'active' ? 'default' : 'secondary'}>
                          {loan.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {selectedCustomerId && customerLoans.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">No loans found for this customer.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}