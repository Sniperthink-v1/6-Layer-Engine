import { ProjectionInputs, MonthlyProjection, ProjectionPlan, ActualData } from '@/types/projection';

export const defaultProjectionInputs: ProjectionInputs = {
  pricePerUnit: 100,
  unitsPerMonth: 1000,
  cogsPercentage: 40,
  fixedCostsPerMonth: 25000,
  dso: 30,
  dpo: 45,
  startingCash: 100000,
};

// Calculate monthly projections based on inputs
export const calculateProjections = (
  inputs: ProjectionInputs,
  horizon: number = 12,
  actualData: ActualData[] = []
): MonthlyProjection[] => {
  const projections: MonthlyProjection[] = [];
  let cashBalance = inputs.startingCash;
  
  for (let month = 1; month <= horizon; month++) {
    const date = new Date();
    date.setMonth(date.getMonth() + month - 1);
    
    // Use actual data if available, otherwise use projections
    const actual = actualData.find(a => a.month === month);
    
    const revenue = actual?.revenue ?? inputs.pricePerUnit * inputs.unitsPerMonth;
    const cogs = actual?.cogs ?? revenue * (inputs.cogsPercentage / 100);
    const grossMargin = revenue - cogs;
    const grossMarginPercentage = (grossMargin / revenue) * 100;
    const fixedCosts = inputs.fixedCostsPerMonth;
    
    // Cash flow with DSO/DPO delays
    const cashIn = month === 1 
      ? revenue * (30 - inputs.dso) / 30 
      : revenue + (month > 1 ? projections[month - 2]?.revenue || 0 : 0) * (inputs.dso / 30);
    
    const cashOut = fixedCosts + (month === 1 
      ? cogs * (30 - inputs.dpo) / 30 
      : cogs + (month > 1 ? projections[month - 2]?.cogs || 0 : 0) * (inputs.dpo / 30));
    
    const netCash = cashIn - cashOut;
    cashBalance += netCash;
    
    // Calculate runway (months of cash remaining at current burn rate)
    const avgMonthlyBurn = month === 1 
      ? Math.abs(netCash) 
      : projections.slice(0, month).reduce((sum, p) => sum + Math.abs(p.netCash), 0) / month;
    
    const runway = avgMonthlyBurn > 0 ? cashBalance / avgMonthlyBurn : 999;
    
    projections.push({
      month,
      date,
      revenue,
      cogs,
      grossMargin,
      grossMarginPercentage,
      fixedCosts,
      cashIn,
      cashOut,
      netCash,
      cashBalance,
      runway: Math.max(0, runway)
    });
  }
  
  return projections;
};

// Generate insights based on projections
export const generateInsights = (projections: MonthlyProjection[], inputs: ProjectionInputs): string[] => {
  const insights: string[] = [];
  
  const lastMonth = projections[projections.length - 1];
  const avgGrossMargin = projections.reduce((sum, p) => sum + p.grossMarginPercentage, 0) / projections.length;
  
  // Cash runway insight
  if (lastMonth.runway < 6) {
    insights.push(`⚠️ Cash runway is ${lastMonth.runway.toFixed(1)} months - consider increasing revenue or reducing costs`);
  } else if (lastMonth.runway > 24) {
    insights.push(`✅ Strong cash position with ${lastMonth.runway.toFixed(1)} months runway`);
  }
  
  // Gross margin insight
  if (avgGrossMargin < 20) {
    insights.push(`📉 Low gross margin at ${avgGrossMargin.toFixed(1)}% - consider optimizing COGS or pricing`);
  } else if (avgGrossMargin > 60) {
    insights.push(`📈 Healthy gross margin at ${avgGrossMargin.toFixed(1)}%`);
  }
  
  // Growth trajectory
  const revenueGrowth = ((lastMonth.revenue - projections[0].revenue) / projections[0].revenue) * 100;
  if (revenueGrowth > 20) {
    insights.push(`🚀 Strong revenue growth projected at ${revenueGrowth.toFixed(1)}% over 12 months`);
  }
  
  return insights.slice(0, 3); // Max 3 insights as per spec
};

export const sampleProjectionPlan: ProjectionPlan = {
  id: '1',
  name: 'Q1 2024 Plan',
  createdAt: new Date(),
  inputs: defaultProjectionInputs,
  projections: calculateProjections(defaultProjectionInputs),
  insights: generateInsights(calculateProjections(defaultProjectionInputs), defaultProjectionInputs),
  isActive: true,
};