import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertInboxCard, AlertItem } from "@/components/alerts/AlertInboxCard";
import { AlertDetailPage } from "@/components/alerts/AlertDetailPage";
import { TakeActionDrawer } from "@/components/alerts/TakeActionDrawer";
import { AlertRulesTable, AlertRule } from "@/components/alerts/AlertRulesTable";
import { CreateAlertRuleModal } from "@/components/alerts/CreateAlertRuleModal";
import { SnoozeModal } from "@/components/alerts/SnoozeModal";
import { AlertsInboxFilters, AlertFilters } from "@/components/alerts/AlertsInboxFilters";
import { AlertsEmptyState } from "@/components/alerts/AlertsEmptyState";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Bell, Settings } from "lucide-react";

const Alerts = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("inbox");
  const [selectedAlert, setSelectedAlert] = useState<AlertItem | null>(null);
  const [takeActionOpen, setTakeActionOpen] = useState(false);
  const [snoozeModalOpen, setSnoozeModalOpen] = useState(false);
  const [createRuleModalOpen, setCreateRuleModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<AlertRule | null>(null);
  const [alertToSnooze, setAlertToSnooze] = useState<string | null>(null);

  const [filters, setFilters] = useState<AlertFilters>({
    businessFunction: [],
    severity: [],
    status: "All",
    timeRange: "7days",
  });

  // Mock alerts data
  const [alerts, setAlerts] = useState<AlertItem[]>([
    {
      id: "1",
      title: "Revenue Drop Alert",
      summary: "Revenue dropped 24% vs last week · North Zone",
      businessFunction: "Revenue",
      severity: "High",
      status: "Open",
      timestamp: "2 hours ago",
      currentValue: "₹42,300",
      threshold: "₹50,000",
      isNew: true,
    },
    {
      id: "2",
      title: "Low Bank Balance",
      summary: "Bank balance below safety threshold · Main Account",
      businessFunction: "Cashflow",
      severity: "High",
      status: "Open",
      timestamp: "5 hours ago",
      currentValue: "₹38,500",
      threshold: "₹50,000",
      isNew: true,
    },
    {
      id: "3",
      title: "Stock-Out Prediction",
      summary: "SKU 'Running Shoes' predicted to stock out by Feb 21",
      businessFunction: "Inventory",
      severity: "Medium",
      status: "Open",
      timestamp: "1 day ago",
      currentValue: "12 units",
      threshold: "20 units",
      isNew: false,
    },
    {
      id: "4",
      title: "Overdue Receivables",
      summary: "3 invoices overdue by more than 60 days",
      businessFunction: "Receivables",
      severity: "Medium",
      status: "Open",
      timestamp: "1 day ago",
      currentValue: "₹2.8L",
      threshold: "₹1L",
      isNew: false,
    },
    {
      id: "5",
      title: "Gross Margin Decline",
      summary: "GP% dropped to 12.5% from 18% last month",
      businessFunction: "Profitability",
      severity: "Low",
      status: "Snoozed",
      timestamp: "3 days ago",
      currentValue: "12.5%",
      threshold: "15%",
      isNew: false,
    },
  ]);

  // Mock alert rules
  const [alertRules, setAlertRules] = useState<AlertRule[]>([
    {
      id: "rule-1",
      name: "Low Bank Balance",
      businessFunction: "Cashflow",
      metric: "Bank Balance",
      condition: "< ₹50,000",
      frequency: "Daily",
      type: "System",
      isActive: true,
    },
    {
      id: "rule-2",
      name: "Net Cashflow Negative",
      businessFunction: "Cashflow",
      metric: "Net Cashflow",
      condition: "< 0 for 7 days",
      frequency: "Daily",
      type: "System",
      isActive: true,
    },
    {
      id: "rule-3",
      name: "Overdue > 60 Days",
      businessFunction: "Receivables",
      metric: "Overdue Amount",
      condition: "> 20% of total",
      frequency: "Weekly",
      type: "System",
      isActive: true,
    },
    {
      id: "rule-4",
      name: "Stock Below Reorder",
      businessFunction: "Inventory",
      metric: "Stock Level",
      condition: "< Reorder Point",
      frequency: "Daily",
      type: "System",
      isActive: true,
    },
    {
      id: "rule-5",
      name: "Daily Revenue Drop",
      businessFunction: "Revenue & Sales",
      metric: "Daily Revenue",
      condition: "> 20% drop vs 7-day avg",
      frequency: "Daily",
      type: "System",
      isActive: true,
    },
    {
      id: "rule-6",
      name: "Gross Margin Alert",
      businessFunction: "Profitability",
      metric: "Gross Margin %",
      condition: "< 15%",
      frequency: "Weekly",
      type: "Custom",
      isActive: false,
    },
  ]);

  // Filter alerts
  const filteredAlerts = alerts.filter((alert) => {
    if (filters.businessFunction.length > 0 && !filters.businessFunction.includes(alert.businessFunction)) {
      return false;
    }
    if (filters.severity.length > 0 && !filters.severity.includes(alert.severity)) {
      return false;
    }
    if (filters.status !== "All" && alert.status !== filters.status) {
      return false;
    }
    return true;
  });

  const handleIgnore = (id: string) => {
    setAlerts(alerts.map((a) => (a.id === id ? { ...a, status: "Dismissed" as const } : a)));
    setSelectedAlert(null);
    toast({
      title: "Alert Dismissed",
      description: "The alert has been moved to history.",
    });
  };

  const handleSnooze = (id: string) => {
    setAlertToSnooze(id);
    setSnoozeModalOpen(true);
  };

  const handleSnoozeConfirm = (duration: string) => {
    if (alertToSnooze) {
      setAlerts(alerts.map((a) => (a.id === alertToSnooze ? { ...a, status: "Snoozed" as const } : a)));
      setSelectedAlert(null);
      toast({
        title: "Alert Snoozed",
        description: `Alert snoozed for ${duration}.`,
      });
    }
    setAlertToSnooze(null);
  };

  const handleTakeAction = (id: string) => {
    const alert = alerts.find((a) => a.id === id);
    if (alert) {
      setSelectedAlert(alert);
      setTakeActionOpen(true);
    }
  };

  const handleMarkResolved = (id: string) => {
    setAlerts(alerts.map((a) => (a.id === id ? { ...a, status: "Resolved" as const } : a)));
    setTakeActionOpen(false);
    setSelectedAlert(null);
    toast({
      title: "Alert Resolved",
      description: "The alert has been marked as resolved.",
    });
  };

  const handleToggleRule = (id: string, isActive: boolean) => {
    setAlertRules(alertRules.map((r) => (r.id === id ? { ...r, isActive } : r)));
  };

  const handleEditRule = (rule: AlertRule) => {
    setEditingRule(rule);
    setCreateRuleModalOpen(true);
  };

  const handleDuplicateRule = (rule: AlertRule) => {
    const newRule: AlertRule = {
      ...rule,
      id: `rule-${Date.now()}`,
      name: `${rule.name} (Copy)`,
      type: "Custom",
    };
    setAlertRules([...alertRules, newRule]);
    toast({
      title: "Rule Duplicated",
      description: "A copy of the rule has been created.",
    });
  };

  const handleDeleteRule = (id: string) => {
    setAlertRules(alertRules.filter((r) => r.id !== id));
    toast({
      title: "Rule Deleted",
      description: "The alert rule has been deleted.",
    });
  };

  const handleSaveRule = (rule: Partial<AlertRule>) => {
    if (editingRule) {
      setAlertRules(alertRules.map((r) => (r.id === editingRule.id ? { ...r, ...rule } : r)));
      toast({
        title: "Rule Updated",
        description: "The alert rule has been updated.",
      });
    } else {
      const newRule: AlertRule = {
        id: `rule-${Date.now()}`,
        name: rule.name || "New Rule",
        businessFunction: rule.businessFunction || "Cashflow",
        metric: rule.metric || "",
        condition: rule.condition || "",
        frequency: rule.frequency || "Daily",
        type: "Custom",
        isActive: true,
      };
      setAlertRules([...alertRules, newRule]);
      toast({
        title: "Rule Created",
        description: "The new alert rule has been created.",
      });
    }
    setEditingRule(null);
  };

  // If an alert is selected, show the detail page
  if (selectedAlert && !takeActionOpen) {
    return (
      <DashboardLayout>
        <AlertDetailPage
          alert={selectedAlert}
          onBack={() => setSelectedAlert(null)}
          onIgnore={handleIgnore}
          onSnooze={handleSnooze}
          onTakeAction={handleTakeAction}
        />
        <SnoozeModal
          open={snoozeModalOpen}
          onClose={() => {
            setSnoozeModalOpen(false);
            setAlertToSnooze(null);
          }}
          onSnooze={handleSnoozeConfirm}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <Bell className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-semibold text-foreground">Alerts</h1>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <div className="px-6 border-b border-border">
            <TabsList className="h-12 bg-transparent p-0 gap-6">
              <TabsTrigger
                value="inbox"
                className="h-12 px-0 pb-0 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
              >
                Alerts Inbox
              </TabsTrigger>
              <TabsTrigger
                value="rules"
                className="h-12 px-0 pb-0 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
              >
                <Settings className="h-4 w-4 mr-2" />
                Alert Rules
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Inbox Tab */}
          <TabsContent value="inbox" className="flex-1 mt-0 flex flex-col">
            <AlertsInboxFilters filters={filters} onFilterChange={setFilters} />
            
            <ScrollArea className="flex-1">
              <div className="p-6">
                {filteredAlerts.length === 0 ? (
                  <AlertsEmptyState />
                ) : (
                  <div className="space-y-3 max-w-4xl">
                    {filteredAlerts.map((alert) => (
                      <AlertInboxCard
                        key={alert.id}
                        alert={alert}
                        isSelected={false}
                        onSelect={setSelectedAlert}
                        onIgnore={handleIgnore}
                        onSnooze={handleSnooze}
                        onTakeAction={handleTakeAction}
                      />
                    ))}
                  </div>
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Rules Tab */}
          <TabsContent value="rules" className="flex-1 mt-0 p-6 overflow-auto">
            <AlertRulesTable
              rules={alertRules}
              onToggleRule={handleToggleRule}
              onEditRule={handleEditRule}
              onDuplicateRule={handleDuplicateRule}
              onDeleteRule={handleDeleteRule}
              onCreateRule={() => {
                setEditingRule(null);
                setCreateRuleModalOpen(true);
              }}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Take Action Drawer */}
      <TakeActionDrawer
        alert={selectedAlert}
        open={takeActionOpen}
        onClose={() => setTakeActionOpen(false)}
        onMarkResolved={handleMarkResolved}
      />

      {/* Snooze Modal */}
      <SnoozeModal
        open={snoozeModalOpen}
        onClose={() => {
          setSnoozeModalOpen(false);
          setAlertToSnooze(null);
        }}
        onSnooze={handleSnoozeConfirm}
      />

      {/* Create/Edit Rule Modal */}
      <CreateAlertRuleModal
        open={createRuleModalOpen}
        onClose={() => {
          setCreateRuleModalOpen(false);
          setEditingRule(null);
        }}
        onSave={handleSaveRule}
        editingRule={editingRule}
      />
    </DashboardLayout>
  );
};

export default Alerts;
