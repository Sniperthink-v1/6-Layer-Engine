export interface ProjectionInputs {
  pricePerUnit: number;
  unitsPerMonth: number;
  cogsPercentage: number;
  fixedCostsPerMonth: number;
  dso: number; // Days Sales Outstanding
  dpo: number; // Days Payable Outstanding
  startingCash: number;
  goal?: {
    type: 'revenue' | 'gm_percentage' | 'runway';
    target: number;
    targetMonth?: number;
  };
}

export interface MonthlyProjection {
  month: number;
  date: Date;
  revenue: number;
  cogs: number;
  grossMargin: number;
  grossMarginPercentage: number;
  fixedCosts: number;
  cashIn: number;
  cashOut: number;
  netCash: number;
  cashBalance: number;
  runway: number;
}

export interface ProjectionPlan {
  id: string;
  name: string;
  createdAt: Date;
  inputs: ProjectionInputs;
  projections: MonthlyProjection[];
  insights: string[];
  isActive: boolean;
}

export interface LeverAdjustments {
  priceAdjustment: number; // -10 to +10 percentage
  unitsAdjustment: number; // -20 to +20 percentage
  cogsAdjustment: number; // -5 to +5 percentage points
  fixedCostsAdjustment: number; // -15 to +15 percentage
  dsoAdjustment: number; // -10 to +10 days
  dpoAdjustment: number; // -10 to +10 days
}

export interface ActualData {
  month: number;
  revenue?: number;
  cogs?: number;
  collections?: number;
  payments?: number;
}

export interface ProjectionSummary {
  revenue: string;
  grossMarginPercentage: string;
  netCash: string;
  runway: string;
}