export interface ForecastDataPoint {
  period: string;
  actual?: number;
  forecast: number;
  confidenceMin: number;
  confidenceMax: number;
  date: Date;
}

export interface AnomalyAlert {
  id: string;
  type: 'warning' | 'critical' | 'info';
  message: string;
  kpi: string;
  severity: number;
  isActive: boolean;
}

export interface ForecastScenario {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  impact: number; // percentage impact
}

export interface PredictionKPI {
  id: string;
  title: string;
  currentValue: string;
  forecastValue: string;
  growthPercentage: string;
  confidence: number;
  trend: 'up' | 'down' | 'stable';
  sparklineData: number[];
  unit: string;
  icon: any;
  description: string;
}

export interface ForecastDetail {
  kpi: PredictionKPI;
  historicalData: ForecastDataPoint[];
  forecastData: ForecastDataPoint[];
  summary: {
    nextPeriodForecast: string;
    growthPercent: string;
    confidenceInterval: string;
  };
  anomalies: AnomalyAlert[];
  scenarios: ForecastScenario[];
}

export interface PredictionHistory {
  id: string;
  kpi: string;
  dateRun: Date;
  horizon: string;
  forecastValue: string;
  actualValue?: string;
  accuracy?: number;
  status: 'active' | 'completed' | 'outdated';
}

export interface TimeHorizon {
  label: string;
  value: string;
  periods: number;
}

export interface PredictionFilter {
  timeHorizon: TimeHorizon;
  product?: string;
  region?: string;
  customerSegment?: string;
  includeHolidays: boolean;
  includePromotions: boolean;
}