export interface ProductUnitEconomics {
  productId: string;
  productName: string;
  category?: string;
  status: 'Active' | 'Inactive';
  launchDate?: Date;
  activeRegions?: string[];
  
  // Pricing & Demand
  listPrice: number;
  averageDiscount: number; // percentage
  netPrice?: number; // derived
  baseUnits: number;
  unitsGrowth: number; // percentage per month
  
  // Cost Structure
  variableCost: number;
  paymentFee: number; // percentage
  returnsRefunds: number; // percentage
  fixedCostAllocation: number;
  
  // Acquisition & Retention (SaaS/Agent)
  cac?: number;
  conversionRate?: number; // percentage
  monthlyChurn?: number; // percentage
  arpu?: number; // derived
  ltv?: number; // derived
  
  // Terms & Cash
  dso: number; // days
  dpo: number; // days
  
  // Capacity
  maxUnits?: number;
  leadTimeRamp?: number; // days
  
  // Metadata
  version: string;
  currency: string;
  horizon: number; // months
  isSystemData: boolean;
  lastUpdate?: Date;
}

export interface UnitEconomicsCalculation {
  contributionPerUnit: number;
  contributionMargin: number; // percentage
  monthlyContribution: number;
  breakevenUnits: number;
  ltvCac?: number;
  paybackMonths?: number;
  feasibility: 'OK' | 'At risk' | 'Negative unit';
}

export interface WhatIfAdjustments {
  priceAdjustment: number; // percentage
  unitsAdjustment: number; // percentage
  variableCostAdjustment: number; // percentage
  discountAdjustment: number; // percentage points
  dsoAdjustment: number; // days
  dpoAdjustment: number; // days
  cacAdjustment?: number; // percentage
  churnAdjustment?: number; // percentage points
}

export interface PortfolioSummary {
  totalMonthlyContribution: number;
  weightedCM: number; // percentage
  portfolioBreakevenUnits: number;
  projectedNetCash: number;
  runway: number; // months
  products: (ProductUnitEconomics & UnitEconomicsCalculation)[];
}

export const defaultUnitEconomics: ProductUnitEconomics = {
  productId: '',
  productName: '',
  status: 'Active',
  listPrice: 100,
  averageDiscount: 10,
  baseUnits: 1000,
  unitsGrowth: 5,
  variableCost: 40,
  paymentFee: 2,
  returnsRefunds: 2,
  fixedCostAllocation: 10000,
  dso: 30,
  dpo: 45,
  version: 'v1',
  currency: 'INR',
  horizon: 12,
  isSystemData: false,
};
