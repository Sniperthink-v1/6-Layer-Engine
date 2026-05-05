import { ProfitabilityKPICards } from "./ProfitabilityKPICards";
import { NetProfitTrendChart } from "./NetProfitTrendChart";
import { TopProfitableProducts } from "./TopProfitableProducts";
import { RevenueCOGSChart } from "./RevenueCOGSChart";
import { OperatingExpensesChart } from "./OperatingExpensesChart";
import { ProfitMarginChart } from "./ProfitMarginChart";
import { ProfitabilityTable } from "./ProfitabilityTable";

export const ProfitabilityTab = () => {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <ProfitabilityKPICards />

      {/* Large Graph + Top Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <NetProfitTrendChart />
        <TopProfitableProducts />
      </div>

      {/* 3 Bar Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <RevenueCOGSChart />
        <OperatingExpensesChart />
        <ProfitMarginChart />
      </div>

      {/* Detailed Table */}
      <ProfitabilityTable />
    </div>
  );
};
