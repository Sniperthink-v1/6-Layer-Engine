import { DashboardLayout } from "@/components/DashboardLayout";
import { MetricCard } from "@/components/MetricCard";
import { TotalRevenueChart } from "@/components/charts/TotalRevenueChart";
import { PopularProductChart } from "@/components/charts/PopularProductChart";
import { AverageOrderChart } from "@/components/charts/AverageOrderChart";
import { AverageSalesChart } from "@/components/charts/AverageSalesChart";
import { TotalSessionsChart } from "@/components/charts/TotalSessionsChart";
import { PurchaseByItemChart } from "@/components/charts/PurchaseByItemChart";
import { UnitsPurchasedChart } from "@/components/charts/UnitsPurchasedChart";
import { TopSuppliersChart } from "@/components/charts/TopSuppliersChart";
import { PurchaseBySupplierChart } from "@/components/charts/PurchaseBySupplierChart";
import { ProfitabilityTab } from "@/components/profitability/ProfitabilityTab";
import { TrendingUp, ShoppingCart, DollarSign, Package, Package2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
const Index = () => {
  return <DashboardLayout>
      <div className="px-8 pt-6 pb-8">
        <div className="max-w-[1440px] mx-auto">
            {/* Header Section */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-[22px] font-medium text-text-primary mb-1 flex items-center gap-2">Hey, Sniperthink
👋<span className="text-xl">👋</span>
                </h1>
                <p className="text-sm text-text-secondary">Monday, 24 February 2024</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" className="gap-2 bg-text-primary text-background hover:bg-text-primary/90 rounded-xl h-10 px-4 text-sm transition-all duration-150">
                  <span className="w-4 h-4 flex items-center justify-center">📅</span>
                  This Month
                </Button>
                <Button variant="secondary" className="gap-2 rounded-xl h-10 px-4 text-sm hover:bg-assistive transition-all duration-150">
                  <span className="w-4 h-4 flex items-center justify-center">📊</span>
                  Compare: Last Month
                </Button>
                <Button variant="secondary" className="gap-2 rounded-xl h-10 px-4 text-sm hover:bg-assistive transition-all duration-150">
                  <span className="w-4 h-4 flex items-center justify-center">⚙️</span>
                  Edit Widget
                </Button>
              </div>
            </div>

            {/* Business Function Tabs */}
            <Tabs defaultValue="revenue-sales" className="w-full">
              <TabsList className="w-full justify-start gap-1 bg-transparent border-b border-border rounded-none h-12 p-0 mb-6">
                <TabsTrigger value="revenue-sales" className="rounded-t-lg rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 h-11 text-[13px] font-medium">
                  REVENUE & SALES
                </TabsTrigger>
                <TabsTrigger value="purchase" className="rounded-t-lg rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 h-11 text-[13px] font-medium">
                  PURCHASE
                </TabsTrigger>
                <TabsTrigger value="profitability" className="rounded-t-lg rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 h-11 text-[13px] font-medium">
                  PROFITABILITY
                </TabsTrigger>
                <TabsTrigger value="inventory" className="rounded-t-lg rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 h-11 text-[13px] font-medium">
                  INVENTORY/STOCK
                </TabsTrigger>
                <TabsTrigger value="cash-flow" className="rounded-t-lg rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 h-11 text-[13px] font-medium">
                  CASH FLOW
                </TabsTrigger>
                <TabsTrigger value="receivables" className="rounded-t-lg rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 h-11 text-[13px] font-medium">
                  RECEIVABLES & PAYABLES
                </TabsTrigger>
                <TabsTrigger value="tax" className="rounded-t-lg rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 h-11 text-[13px] font-medium">
                  TAX/GST
                </TabsTrigger>
                <TabsTrigger value="expense" className="rounded-t-lg rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 h-11 text-[13px] font-medium">
                  EXPENSE
                </TabsTrigger>
              </TabsList>

              <TabsContent value="revenue-sales" className="mt-0">
                {/* Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <MetricCard title="Sales performance" value="₹23,127" change="12%" isPositive={true} icon={TrendingUp} />
              <MetricCard title="Total Sales" value="1,849" change="3%" isPositive={true} icon={ShoppingCart} />
              <MetricCard title="Average Revenue" value="₹15,239" change="8%" isPositive={true} icon={DollarSign} />
              <MetricCard title="Average Order" value="2,034" change="3%" isPositive={false} icon={Package} />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div className="lg:col-span-2">
                <TotalRevenueChart />
              </div>
              <div>
                <PopularProductChart />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <AverageOrderChart />
              <AverageSalesChart />
              <TotalSessionsChart />
            </div>
              </TabsContent>

              <TabsContent value="purchase" className="mt-0">
                {/* Purchase Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                  <MetricCard title="Total Purchases" value="₹4,28,450" change="15%" isPositive={true} icon={ShoppingCart} />
                  <MetricCard title="Total Units Purchased" value="24,410" change="8%" isPositive={true} icon={Package2} />
                  <MetricCard title="Average Purchase Cost" value="₹17,540" change="5%" isPositive={false} icon={DollarSign} />
                  <MetricCard title="Purchase Returns" value="₹12,350" change="2%" isPositive={false} icon={Undo2} />
                </div>

                {/* Purchase Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  <div className="lg:col-span-2">
                    <PurchaseByItemChart />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <UnitsPurchasedChart />
                  <TopSuppliersChart />
                  <PurchaseBySupplierChart />
                </div>
              </TabsContent>

              <TabsContent value="profitability" className="mt-0">
                <ProfitabilityTab />
              </TabsContent>

              <TabsContent value="inventory" className="mt-0">
                <div className="text-center py-12 text-text-secondary">
                  Inventory/Stock data coming soon
                </div>
              </TabsContent>

              <TabsContent value="cash-flow" className="mt-0">
                <div className="text-center py-12 text-text-secondary">
                  Cash flow analysis coming soon
                </div>
              </TabsContent>

              <TabsContent value="receivables" className="mt-0">
                <div className="text-center py-12 text-text-secondary">
                  Receivables & Payables coming soon
                </div>
              </TabsContent>

              <TabsContent value="tax" className="mt-0">
                <div className="text-center py-12 text-text-secondary">
                  Tax/GST reports coming soon
                </div>
              </TabsContent>

              <TabsContent value="expense" className="mt-0">
                <div className="text-center py-12 text-text-secondary">
                  Expense tracking coming soon
                </div>
              </TabsContent>
            </Tabs>
        </div>
      </div>
    </DashboardLayout>;
};
export default Index;