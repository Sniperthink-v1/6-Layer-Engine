import { ProductUnitEconomics, UnitEconomicsCalculation, WhatIfAdjustments } from '@/types/unitEconomics';

export const calculateUnitEconomics = (
  product: ProductUnitEconomics,
  adjustments?: WhatIfAdjustments
): UnitEconomicsCalculation => {
  // Apply adjustments if provided
  const adjustedProduct = adjustments ? applyAdjustments(product, adjustments) : product;
  
  // Calculate net price
  const netPrice = adjustedProduct.listPrice * (1 - adjustedProduct.averageDiscount / 100);
  
  // Calculate contribution per unit
  const paymentFeeAmount = netPrice * (adjustedProduct.paymentFee / 100);
  const returnsAmount = netPrice * (adjustedProduct.returnsRefunds / 100);
  const contributionPerUnit = netPrice - adjustedProduct.variableCost - paymentFeeAmount - returnsAmount;
  
  // Calculate contribution margin percentage
  const contributionMargin = (contributionPerUnit / netPrice) * 100;
  
  // Calculate monthly contribution
  const monthlyContribution = contributionPerUnit * adjustedProduct.baseUnits;
  
  // Calculate breakeven units
  const breakevenUnits = adjustedProduct.fixedCostAllocation / contributionPerUnit;
  
  // Calculate LTV/CAC for SaaS products
  let ltvCac: number | undefined;
  let paybackMonths: number | undefined;
  
  if (adjustedProduct.cac && adjustedProduct.monthlyChurn && adjustedProduct.arpu) {
    const avgLifetimeMonths = 1 / (adjustedProduct.monthlyChurn / 100);
    const ltv = adjustedProduct.arpu * avgLifetimeMonths;
    ltvCac = ltv / adjustedProduct.cac;
    paybackMonths = adjustedProduct.cac / adjustedProduct.arpu;
  }
  
  // Determine feasibility
  let feasibility: 'OK' | 'At risk' | 'Negative unit';
  if (contributionPerUnit <= 0) {
    feasibility = 'Negative unit';
  } else if (adjustedProduct.maxUnits && breakevenUnits > adjustedProduct.maxUnits) {
    feasibility = 'At risk';
  } else if (contributionMargin < 20) {
    feasibility = 'At risk';
  } else {
    feasibility = 'OK';
  }
  
  return {
    contributionPerUnit,
    contributionMargin,
    monthlyContribution,
    breakevenUnits,
    ltvCac,
    paybackMonths,
    feasibility,
  };
};

export const applyAdjustments = (
  product: ProductUnitEconomics,
  adjustments: WhatIfAdjustments
): ProductUnitEconomics => {
  return {
    ...product,
    listPrice: product.listPrice * (1 + adjustments.priceAdjustment / 100),
    baseUnits: product.baseUnits * (1 + adjustments.unitsAdjustment / 100),
    variableCost: product.variableCost * (1 + adjustments.variableCostAdjustment / 100),
    averageDiscount: product.averageDiscount + adjustments.discountAdjustment,
    dso: product.dso + adjustments.dsoAdjustment,
    dpo: product.dpo + adjustments.dpoAdjustment,
    cac: product.cac && adjustments.cacAdjustment 
      ? product.cac * (1 + adjustments.cacAdjustment / 100) 
      : product.cac,
    monthlyChurn: product.monthlyChurn && adjustments.churnAdjustment
      ? product.monthlyChurn + adjustments.churnAdjustment
      : product.monthlyChurn,
  };
};

export const calculateMonthlyProjection = (
  product: ProductUnitEconomics,
  calculations: UnitEconomicsCalculation,
  month: number
): { revenue: number; contribution: number; cashBalance: number } => {
  // Apply growth
  const units = product.baseUnits * Math.pow(1 + product.unitsGrowth / 100, month - 1);
  const netPrice = product.listPrice * (1 - product.averageDiscount / 100);
  const revenue = units * netPrice;
  const contribution = units * calculations.contributionPerUnit;
  
  // Simplified cash calculation (would need full projection context for accurate result)
  const cashBalance = contribution - product.fixedCostAllocation;
  
  return { revenue, contribution, cashBalance };
};

export const sampleProducts: ProductUnitEconomics[] = [
  {
    productId: 'PRD001',
    productName: 'Premium Widget',
    category: 'Hardware',
    status: 'Active',
    launchDate: new Date('2024-01-15'),
    activeRegions: ['North', 'South'],
    listPrice: 150,
    averageDiscount: 10,
    baseUnits: 1200,
    unitsGrowth: 8,
    variableCost: 60,
    paymentFee: 2.5,
    returnsRefunds: 3,
    fixedCostAllocation: 25000,
    dso: 30,
    dpo: 45,
    maxUnits: 5000,
    leadTimeRamp: 30,
    version: 'v2',
    currency: 'INR',
    horizon: 12,
    isSystemData: true,
    lastUpdate: new Date(),
  },
  {
    productId: 'PRD002',
    productName: 'SaaS Platform',
    category: 'Software',
    status: 'Active',
    launchDate: new Date('2023-06-01'),
    activeRegions: ['Global'],
    listPrice: 99,
    averageDiscount: 15,
    baseUnits: 500,
    unitsGrowth: 12,
    variableCost: 15,
    paymentFee: 3,
    returnsRefunds: 5,
    fixedCostAllocation: 40000,
    cac: 200,
    conversionRate: 5,
    monthlyChurn: 3,
    arpu: 84,
    dso: 0,
    dpo: 30,
    version: 'v1',
    currency: 'INR',
    horizon: 12,
    isSystemData: true,
    lastUpdate: new Date(),
  },
  {
    productId: 'PRD003',
    productName: 'Basic Widget',
    category: 'Hardware',
    status: 'Active',
    launchDate: new Date('2023-03-20'),
    activeRegions: ['North'],
    listPrice: 75,
    averageDiscount: 12,
    baseUnits: 2000,
    unitsGrowth: 5,
    variableCost: 35,
    paymentFee: 2,
    returnsRefunds: 2,
    fixedCostAllocation: 18000,
    dso: 45,
    dpo: 60,
    maxUnits: 8000,
    version: 'v1',
    currency: 'INR',
    horizon: 12,
    isSystemData: true,
    lastUpdate: new Date(),
  },
];
