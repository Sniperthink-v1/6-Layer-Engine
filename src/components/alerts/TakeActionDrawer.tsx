import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AlertItem } from "./AlertInboxCard";
import { Lightbulb, ExternalLink, Check, TrendingUp } from "lucide-react";
import { useState } from "react";

interface TakeActionDrawerProps {
  alert: AlertItem | null;
  open: boolean;
  onClose: () => void;
  onMarkResolved: (id: string) => void;
}

interface ActionOption {
  id: string;
  title: string;
  description: string;
  actions: string[];
  impact: string;
}

export const TakeActionDrawer = ({
  alert,
  open,
  onClose,
  onMarkResolved,
}: TakeActionDrawerProps) => {
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  if (!alert) return null;

  const actionOptions: ActionOption[] = [
    {
      id: "option-a",
      title: "Option A — Improve Collections",
      description: "Focus on recovering overdue payments from top customers",
      actions: [
        "Call top 5 overdue customers immediately",
        "Offer 2% early payment discount for settlement within 7 days",
        "Send payment reminder emails to remaining customers",
        "Schedule follow-up calls for next week",
      ],
      impact: "+₹2.4L recovery potential",
    },
    {
      id: "option-b",
      title: "Option B — Boost Sales Volume",
      description: "Increase order frequency from existing customers",
      actions: [
        "Launch flash sale for top 10 products",
        "Offer bulk order discounts",
        "Re-engage dormant customers with special offers",
      ],
      impact: "+18% revenue potential",
    },
    {
      id: "option-c",
      title: "Option C — Reduce Costs",
      description: "Cut operational expenses to improve margins",
      actions: [
        "Review vendor contracts for negotiation",
        "Optimize inventory levels",
        "Reduce marketing spend on underperforming channels",
      ],
      impact: "-12% cost reduction",
    },
  ];

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-[520px] overflow-y-auto">
        <SheetHeader className="space-y-1">
          <SheetTitle className="text-lg">Action Plan for {alert.title}</SheetTitle>
          <p className="text-sm text-muted-foreground">
            AI-generated recommendations based on your business data
          </p>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Recommended Actions */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              Recommended Actions
            </h3>
            
            <div className="space-y-4">
              {actionOptions.map((option) => (
                <Card
                  key={option.id}
                  className={`cursor-pointer transition-all ${
                    selectedAction === option.id
                      ? "ring-2 ring-primary border-primary"
                      : "hover:shadow-md"
                  }`}
                  onClick={() => setSelectedAction(option.id)}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-sm font-medium">{option.title}</CardTitle>
                      {selectedAction === option.id && (
                        <Check className="h-4 w-4 text-primary" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{option.description}</p>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <ul className="space-y-1.5 mb-3">
                      {option.actions.map((action, idx) => (
                        <li key={idx} className="text-xs text-muted-foreground flex items-start gap-2">
                          <span className="text-primary">•</span>
                          {action}
                        </li>
                      ))}
                    </ul>
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      {option.impact}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <Separator />

          {/* Link to Projection Layer */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Simulate Impact</h3>
            <Card className="bg-muted/30">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground mb-3">
                  See how this action would affect your projections in the What-if Simulator.
                </p>
                <Button variant="outline" className="w-full" asChild>
                  <a href="/projections">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Impact in Projections
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>

          <Separator />

          {/* Notes & Status */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Notes</h3>
            <Textarea
              placeholder="Add notes about your action plan..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[100px] resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                // Mark as in progress
                onClose();
              }}
            >
              Mark In Progress
            </Button>
            <Button
              className="flex-1"
              onClick={() => onMarkResolved(alert.id)}
              disabled={!selectedAction}
            >
              Mark Resolved
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
