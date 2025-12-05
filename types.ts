
export type Currency = 'INR' | 'PKR' | 'PAL';

export type CalculatorMode = 'PROFIT_LOSS';

export interface CalculationResult {
  id: string;
  date: number;
  mode: CalculatorMode;
  inputs: {
    amount: number;
    rate: number; // percentage
    isLoss?: boolean; // for profit/loss mode
    taxRate?: number; // percentage deduction on profit
  };
  outputs: {
    totalValue: number;
    profitOrLossAmount: number;
    investedAmount: number;
    roi: number; // percentage
    taxAmount?: number;
    netProfit?: number; // Profit after tax
  };
  currency: Currency;
}

export interface ChartDataPoint {
  name: string;
  invested: number;
  value: number;
}
