import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { calculateLoan } from "@/lib/loanCalculations";
import { saveLoan, saveTransaction, getCustomers } from "@/lib/storage";
import { Loan, Transaction } from "@/types/loan";
import { useToast } from "@/hooks/use-toast";

interface LoanFormProps {
  onLoanCreated: () => void;
}

export function LoanForm({ onLoanCreated }: LoanFormProps) {
  const [customerId, setCustomerId] = useState("");
  const [principal, setPrincipal] = useState("");
  const [period, setPeriod] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [calculation, setCalculation] = useState<any>(null);
  const { toast } = useToast();

  const customers = getCustomers();

  const handleCalculate = () => {
    if (!principal || !period || !interestRate) {
      toast({
        title: "Missing Information",
        description: "Please fill all loan details to calculate",
        variant: "destructive",
      });
      return;
    }

    const calc = calculateLoan(
      parseFloat(principal),
      parseFloat(period),
      parseFloat(interestRate)
    );
    setCalculation(calc);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!customerId || !calculation) {
      toast({
        title: "Missing Information",
        description: "Please select a customer and calculate the loan first",
        variant: "destructive",
      });
      return;
    }

    const loanId = `LOAN${Date.now()}`;
    const now = new Date();

    const newLoan: Loan = {
      id: loanId,
      customerId,
      principal: parseFloat(principal),
      period: parseFloat(period),
      interestRate: parseFloat(interestRate),
      totalInterest: calculation.totalInterest,
      totalAmount: calculation.totalAmount,
      monthlyEmi: calculation.monthlyEmi,
      amountPaid: 0,
      remainingAmount: calculation.totalAmount,
      emisPaid: 0,
      remainingEmis: calculation.totalEmis,
      createdAt: now,
      status: 'active',
    };

    const transaction: Transaction = {
      id: `TXN${Date.now()}`,
      loanId,
      type: 'emi',
      amount: parseFloat(principal),
      date: now,
      balanceAfter: calculation.totalAmount,
      description: 'Loan disbursed',
    };

    saveLoan(newLoan);
    saveTransaction(transaction);

    toast({
      title: "Loan Created Successfully",
      description: `Loan ID: ${loanId} for ₹${principal}`,
    });

    // Reset form
    setCustomerId("");
    setPrincipal("");
    setPeriod("");
    setInterestRate("");
    setCalculation(null);
    
    onLoanCreated();
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Create New Loan</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customer">Customer</Label>
              <Select value={customerId} onValueChange={setCustomerId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select customer" />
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

            <div className="space-y-2">
              <Label htmlFor="principal">Loan Amount (₹)</Label>
              <Input
                id="principal"
                type="number"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
                placeholder="Enter loan amount"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="period">Loan Period (Years)</Label>
              <Input
                id="period"
                type="number"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="Enter period in years"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rate">Interest Rate (%)</Label>
              <Input
                id="rate"
                type="number"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                placeholder="Enter interest rate"
              />
            </div>
          </div>

          <div className="flex gap-4">
            <Button type="button" variant="outline" onClick={handleCalculate}>
              Calculate Loan
            </Button>
            <Button type="submit" disabled={!calculation}>
              Create Loan
            </Button>
          </div>

          {calculation && (
            <div className="mt-6 p-4 bg-accent rounded-lg">
              <h3 className="font-semibold mb-3">Loan Calculation</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Principal Amount:</span>
                  <div className="font-medium">₹{parseFloat(principal).toLocaleString()}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Total Interest:</span>
                  <div className="font-medium">₹{calculation.totalInterest.toLocaleString()}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Total Amount:</span>
                  <div className="font-medium">₹{calculation.totalAmount.toLocaleString()}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Monthly EMI:</span>
                  <div className="font-medium">₹{calculation.monthlyEmi.toLocaleString()}</div>
                </div>
              </div>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}