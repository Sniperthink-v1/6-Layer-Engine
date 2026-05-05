import { ForecastDataPoint } from '@/types/prediction';

export const generateHistoricalData = (kpiId: string): ForecastDataPoint[] => {
  const baseData: Record<string, { base: number; trend: number; volatility: number }> = {
    revenue: { base: 2000000, trend: 0.05, volatility: 0.1 },
    cashflow: { base: 8000000, trend: 0.03, volatility: 0.08 },
    inventory: { base: 12000, trend: 0.04, volatility: 0.12 },
    receivables: { base: 18000000, trend: -0.02, volatility: 0.06 },
    leads: { base: 24, trend: 0.02, volatility: 0.15 }
  };

  const config = baseData[kpiId] || baseData.revenue;
  const months = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
  const data: ForecastDataPoint[] = [];

  months.forEach((month, index) => {
    const trendFactor = 1 + (config.trend * index);
    const volatilityFactor = 1 + (Math.random() - 0.5) * config.volatility;
    const value = config.base * trendFactor * volatilityFactor;
    
    data.push({
      period: month,
      actual: Math.round(value),
      forecast: Math.round(value * (1 + (Math.random() - 0.5) * 0.05)), // Small forecast variance
      confidenceMin: Math.round(value * 0.9),
      confidenceMax: Math.round(value * 1.1),
      date: new Date(2024, index + 7, 1) // Aug 2024 to Jan 2025
    });
  });

  return data;
};

export const generatePredictionData = (kpiId: string): ForecastDataPoint[] => {
  const baseData: Record<string, { base: number; trend: number; volatility: number; seasonal?: number[] }> = {
    revenue: { 
      base: 2450000, 
      trend: 0.08, 
      volatility: 0.12,
      seasonal: [1.0, 1.05, 1.15, 1.08, 0.95, 1.02] // Seasonal factors
    },
    cashflow: { 
      base: 8520000, 
      trend: 0.04, 
      volatility: 0.1,
      seasonal: [1.0, 1.02, 1.08, 1.05, 0.98, 1.01]
    },
    inventory: { 
      base: 12450, 
      trend: 0.06, 
      volatility: 0.15,
      seasonal: [1.0, 1.1, 1.2, 1.15, 1.05, 1.08]
    },
    receivables: { 
      base: 18200000, 
      trend: -0.05, 
      volatility: 0.08,
      seasonal: [1.0, 0.95, 0.9, 0.92, 0.94, 0.96]
    },
    leads: { 
      base: 24.8, 
      trend: 0.03, 
      volatility: 0.2,
      seasonal: [1.0, 1.02, 1.05, 1.08, 1.03, 1.06]
    }
  };

  const config = baseData[kpiId] || baseData.revenue;
  const months = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
  const data: ForecastDataPoint[] = [];

  months.forEach((month, index) => {
    const trendFactor = 1 + (config.trend * (index + 1));
    const seasonalFactor = config.seasonal ? config.seasonal[index] : 1;
    const confidenceRange = config.volatility;
    
    const baseValue = config.base * trendFactor * seasonalFactor;
    const forecast = Math.round(baseValue);
    const confidenceMin = Math.round(baseValue * (1 - confidenceRange));
    const confidenceMax = Math.round(baseValue * (1 + confidenceRange));

    data.push({
      period: month,
      forecast,
      confidenceMin,
      confidenceMax,
      date: new Date(2025, index + 1, 1) // Feb 2025 to Jul 2025
    });
  });

  return data;
};