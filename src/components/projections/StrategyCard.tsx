import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, TrendingUp } from "lucide-react";

interface StrategyCardProps {
  title: string;
  period: string;
  tactics: string[];
  impact: string;
  impactPercent: number;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const StrategyCard = ({
  title,
  period,
  tactics,
  impact,
  impactPercent,
  onEdit,
  onDelete
}: StrategyCardProps) => {
  return (
    <Card className="border-primary/20 bg-accent/5">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{title}</CardTitle>
            <p className="text-sm text-muted-foreground">{period}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={onEdit}>
              <Edit className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="text-sm font-semibold mb-2 text-foreground">Tactics</h4>
          <ul className="space-y-1.5">
            {tactics.map((tactic, idx) => (
              <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>{tactic}</span>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="pt-3 border-t flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Predicted Impact</span>
          <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
            <TrendingUp className="h-3 w-3 mr-1" />
            {impact} (+{impactPercent}%)
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};
