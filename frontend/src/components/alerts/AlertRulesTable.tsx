import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Edit, Copy, Trash2, Plus } from "lucide-react";

export interface AlertRule {
  id: string;
  name: string;
  businessFunction: string;
  metric: string;
  condition: string;
  frequency: string;
  type: "System" | "Custom";
  isActive: boolean;
}

interface AlertRulesTableProps {
  rules: AlertRule[];
  onToggleRule: (id: string, isActive: boolean) => void;
  onEditRule: (rule: AlertRule) => void;
  onDuplicateRule: (rule: AlertRule) => void;
  onDeleteRule: (id: string) => void;
  onCreateRule: () => void;
}

export const AlertRulesTable = ({
  rules,
  onToggleRule,
  onEditRule,
  onDuplicateRule,
  onDeleteRule,
  onCreateRule,
}: AlertRulesTableProps) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Alert Rules</h2>
          <p className="text-sm text-muted-foreground">
            Manage system defaults and custom alert rules
          </p>
        </div>
        <Button onClick={onCreateRule}>
          <Plus className="h-4 w-4 mr-2" />
          Create Rule
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rule Name</TableHead>
              <TableHead>Business Function</TableHead>
              <TableHead>Metric</TableHead>
              <TableHead>Condition</TableHead>
              <TableHead>Frequency</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rules.map((rule) => (
              <TableRow key={rule.id}>
                <TableCell className="font-medium">{rule.name}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-background">
                    {rule.businessFunction}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{rule.metric}</TableCell>
                <TableCell className="text-muted-foreground">{rule.condition}</TableCell>
                <TableCell className="text-muted-foreground">{rule.frequency}</TableCell>
                <TableCell>
                  <Badge
                    variant={rule.type === "System" ? "secondary" : "default"}
                    className="text-xs"
                  >
                    {rule.type}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Switch
                    checked={rule.isActive}
                    onCheckedChange={(checked) => onToggleRule(rule.id, checked)}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onEditRule(rule)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onDuplicateRule(rule)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    {rule.type === "Custom" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => onDeleteRule(rule.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
