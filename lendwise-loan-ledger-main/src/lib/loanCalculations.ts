import { LoanCalculation } from "@/types/loan";

export function calculateLoan(
  principal: number,
  period: number,
  interestRate: number
): LoanCalculation {
  // Simple Interest: I = P * N * R / 100
  const totalInterest = (principal * period * interestRate) / 100;
  const totalAmount = principal + totalInterest;
  const totalEmis = period * 12; // Convert years to months
  const monthlyEmi = totalAmount / totalEmis;

  return {
    totalInterest,
    totalAmount,
    monthlyEmi,
    totalEmis,
  };
}

export function calculateRemainingEmis(
  totalAmount: number,
  amountPaid: number,
  monthlyEmi: number
): number {
  const remainingAmount = totalAmount - amountPaid;
  return Math.ceil(remainingAmount / monthlyEmi);
}

export function calculateLumpSumImpact(
  remainingAmount: number,
  lumpSumAmount: number,
  monthlyEmi: number
): {
  newRemainingAmount: number;
  emisReduced: number;
  newRemainingEmis: number;
} {
  const newRemainingAmount = remainingAmount - lumpSumAmount;
  const emisReduced = Math.floor(lumpSumAmount / monthlyEmi);
  const newRemainingEmis = Math.ceil(newRemainingAmount / monthlyEmi);

  return {
    newRemainingAmount,
    emisReduced,
    newRemainingEmis,
  };
}