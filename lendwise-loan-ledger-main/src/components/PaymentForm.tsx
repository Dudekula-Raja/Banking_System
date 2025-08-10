import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { getLoanById, saveLoan, saveTransaction, getLoans } from "@/lib/storage";
import { calculateLumpSumImpact, calculateRemainingEmis } from "@/lib/loanCalculations";
import { Transaction } from "@/types/loan";
import { useToast } from "@/hooks/use-toast";

interface PaymentFormProps {
  onPaymentMade: () => void;
}

export function PaymentForm({ onPaymentMade }: PaymentFormProps) {
  const [loanId, setLoanId] = useState("");
  const [paymentType, setPaymentType] = useState<"emi" | "lumpsum">("emi");
  const [amount, setAmount] = useState("");
  const [selectedLoan, setSelectedLoan] = useState<any>(null);
  const { toast } = useToast();

  const activeLoans = getLoans().filter(loan => loan.status === 'active');

  const handleLoanSelect = (id: string) => {
    setLoanId(id);
    const loan = getLoanById(id);
    setSelectedLoan(loan);
    
    if (loan && paymentType === 'emi') {
      setAmount(loan.monthlyEmi.toString());
    } else {
      setAmount("");
    }
  };

  const handlePaymentTypeChange = (type: "emi" | "lumpsum") => {
    setPaymentType(type);
    
    if (selectedLoan) {
      if (type === 'emi') {
        setAmount(selectedLoan.monthlyEmi.toString());
      } else {
        setAmount("");
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!loanId || !amount || !selectedLoan) {
      toast({
        title: "Missing Information",
        description: "Please select a loan and enter payment amount",
        variant: "destructive",
      });
      return;
    }

    const paymentAmount = parseFloat(amount);
    
    if (paymentAmount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Payment amount must be greater than 0",
        variant: "destructive",
      });
      return;
    }

    if (paymentAmount > selectedLoan.remainingAmount) {
      toast({
        title: "Amount Too High",
        description: "Payment amount cannot exceed remaining loan amount",
        variant: "destructive",
      });
      return;
    }

    const updatedLoan = { ...selectedLoan };
    updatedLoan.amountPaid += paymentAmount;
    updatedLoan.remainingAmount -= paymentAmount;

    let description = "";
    
    if (paymentType === 'emi') {
      updatedLoan.emisPaid += 1;
      updatedLoan.remainingEmis = calculateRemainingEmis(
        updatedLoan.totalAmount,
        updatedLoan.amountPaid,
        updatedLoan.monthlyEmi
      );
      description = `EMI payment #${updatedLoan.emisPaid}`;
    } else {
      const impact = calculateLumpSumImpact(
        selectedLoan.remainingAmount,
        paymentAmount,
        selectedLoan.monthlyEmi
      );
      updatedLoan.remainingEmis = impact.newRemainingEmis;
      description = `Lump sum payment (${impact.emisReduced} EMIs reduced)`;
    }

    if (updatedLoan.remainingAmount <= 0) {
      updatedLoan.status = 'completed';
      updatedLoan.remainingAmount = 0;
      updatedLoan.remainingEmis = 0;
    }

    const transaction: Transaction = {
      id: `TXN${Date.now()}`,
      loanId,
      type: paymentType,
      amount: paymentAmount,
      date: new Date(),
      balanceAfter: updatedLoan.remainingAmount,
      description,
    };

    saveLoan(updatedLoan);
    saveTransaction(transaction);

    toast({
      title: "Payment Successful",
      description: `₹${paymentAmount.toLocaleString()} paid for loan ${loanId}`,
    });

    // Reset form
    setLoanId("");
    setAmount("");
    setSelectedLoan(null);
    
    onPaymentMade();
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Make Payment</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="loan">Select Loan</Label>
            <Select value={loanId} onValueChange={handleLoanSelect}>
              <SelectTrigger>
                <SelectValue placeholder="Select loan to pay" />
              </SelectTrigger>
              <SelectContent>
                {activeLoans.map((loan) => (
                  <SelectItem key={loan.id} value={loan.id}>
                    {loan.id} - ₹{loan.remainingAmount.toLocaleString()} remaining
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedLoan && (
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-medium mb-2">Loan Details</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Remaining Amount:</span>
                  <div className="font-medium">₹{selectedLoan.remainingAmount.toLocaleString()}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Monthly EMI:</span>
                  <div className="font-medium">₹{selectedLoan.monthlyEmi.toLocaleString()}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">EMIs Remaining:</span>
                  <div className="font-medium">{selectedLoan.remainingEmis}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Status:</span>
                  <div className="font-medium capitalize">{selectedLoan.status}</div>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <Label>Payment Type</Label>
            <RadioGroup
              value={paymentType}
              onValueChange={handlePaymentTypeChange}
              className="flex flex-row space-x-6"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="emi" id="emi" />
                <Label htmlFor="emi">EMI Payment</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="lumpsum" id="lumpsum" />
                <Label htmlFor="lumpsum">Lump Sum Payment</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Payment Amount (₹)</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter payment amount"
              disabled={paymentType === 'emi' && selectedLoan}
            />
            {paymentType === 'emi' && (
              <p className="text-sm text-muted-foreground">
                EMI amount is automatically set based on the loan
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={!selectedLoan}>
            Make Payment
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}