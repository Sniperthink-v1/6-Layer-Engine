import { useState, useMemo } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { ProjectionStepperBar } from "@/components/projections/ProjectionStepperBar";
import { DriversPanel, DriverValues } from "@/components/projections/DriversPanel";
import { ScenarioResultPanel } from "@/components/projections/ScenarioResultPanel";
import { ScenarioActionBar } from "@/components/projections/ScenarioActionBar";
import { CompareScenarios, SavedScenario } from "@/components/projections/CompareScenarios";

const defaultBaselines: DriverValues = {
  customers: 135,
  newCustomersPerMonth: 8,
  churnRate: 3,
  avgRevenuePerCustomer: 77778,
  avgOrdersPerCustomer: 1.2,
  avgDiscount: 5,
  cogsPercent: 45,
  operatingExpenses: 2500000,
  otherFixedCosts: 500000,
};

const Projections = () => {
  // Stepper state
  const [targetMetric, setTargetMetric] = useState("total-revenue");
  const [period, setPeriod] = useState("12m");
  const [baselineMode, setBaselineMode] = useState("predicted");

  // Driver values
  const [drivers, setDrivers] = useState<DriverValues>({ ...defaultBaselines });

  // Saved scenarios
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>([
    {
      id: "1",
      name: "More Customers + Same Pricing",
      targetMetric: "total-revenue",
      period: "12m",
      lastModified: "Dec 2, 2025",
      baselineValue: 10500000,
      scenarioValue: 11625000,
      changePct: 10.7,
      drivers: { customers: 150, avgRevenuePerCustomer: 77778, avgDiscount: 5 },
    },
    {
      id: "2",
      name: "Premium Pricing Strategy",
      targetMetric: "total-revenue",
      period: "12m",
      lastModified: "Dec 1, 2025",
      baselineValue: 10500000,
      scenarioValue: 12200000,
      changePct: 16.2,
      drivers: { customers: 135, avgRevenuePerCustomer: 95000, avgDiscount: 3 },
    },
  ]);

  // Compare modal
  const [showCompare, setShowCompare] = useState(false);

  // Calculate baseline and scenario values
  const calculations = useMemo(() => {
    const baselineRevenue =
      defaultBaselines.customers *
      defaultBaselines.avgRevenuePerCustomer *
      defaultBaselines.avgOrdersPerCustomer *
      (1 - defaultBaselines.avgDiscount / 100);

    const scenarioRevenue =
      drivers.customers *
      drivers.avgRevenuePerCustomer *
      drivers.avgOrdersPerCustomer *
      (1 - drivers.avgDiscount / 100);

    // Generate monthly data
    const months = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
    const periodMonths = period === "1m" ? 1 : period === "3m" ? 3 : period === "6m" ? 6 : 12;
    const selectedMonths = months.slice(0, periodMonths);

    const monthlyData = selectedMonths.map((month, idx) => {
      const growthFactor = 1 + (idx * 0.02); // 2% monthly growth
      return {
        month,
        baseline: Math.round((baselineRevenue / 12) * growthFactor),
        scenario: Math.round((scenarioRevenue / 12) * growthFactor),
      };
    });

    return {
      baselineValue: Math.round(baselineRevenue),
      scenarioValue: Math.round(scenarioRevenue),
      monthlyData,
    };
  }, [drivers, period]);

  // Check if drivers have changed
  const hasChanges = useMemo(() => {
    return Object.keys(defaultBaselines).some(
      (key) => drivers[key as keyof DriverValues] !== defaultBaselines[key as keyof DriverValues]
    );
  }, [drivers]);

  const handleDriverChange = (key: keyof DriverValues, value: number) => {
    setDrivers(prev => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setDrivers({ ...defaultBaselines });
  };

  const handleSave = (name: string) => {
    const newScenario: SavedScenario = {
      id: Date.now().toString(),
      name,
      targetMetric,
      period,
      lastModified: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      baselineValue: calculations.baselineValue,
      scenarioValue: calculations.scenarioValue,
      changePct: ((calculations.scenarioValue - calculations.baselineValue) / calculations.baselineValue) * 100,
      drivers: {
        customers: drivers.customers,
        avgRevenuePerCustomer: drivers.avgRevenuePerCustomer,
        avgDiscount: drivers.avgDiscount,
      },
    };
    setSavedScenarios(prev => [...prev, newScenario]);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-24">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Business Projections</h1>
          <p className="text-muted-foreground mt-1">
            Set targets, adjust drivers, and simulate business scenarios in real-time
          </p>
        </div>

        {/* Step Wizard */}
        <ProjectionStepperBar
          targetMetric={targetMetric}
          setTargetMetric={setTargetMetric}
          period={period}
          setPeriod={setPeriod}
          baselineMode={baselineMode}
          setBaselineMode={setBaselineMode}
        />

        {/* Main Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Drivers Panel */}
          <div className="lg:col-span-3">
            <DriversPanel
              drivers={drivers}
              baselines={defaultBaselines}
              onChange={handleDriverChange}
              targetMetric={targetMetric}
            />
          </div>

          {/* Right: Result Panel */}
          <div className="lg:col-span-2">
            <ScenarioResultPanel
              targetMetric={targetMetric}
              period={period}
              baselineValue={calculations.baselineValue}
              scenarioValue={calculations.scenarioValue}
              monthlyData={calculations.monthlyData}
            />
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <ScenarioActionBar
        onReset={handleReset}
        onSave={handleSave}
        onCompare={() => setShowCompare(true)}
        hasChanges={hasChanges}
      />

      {/* Compare Scenarios Modal */}
      <CompareScenarios
        open={showCompare}
        onClose={() => setShowCompare(false)}
        scenarios={savedScenarios}
        baselineValue={calculations.baselineValue}
      />
    </DashboardLayout>
  );
};

export default Projections;
