import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";

interface AIExplanationPanelProps {
  insights: string[];
}

export const AIExplanationPanel = ({ insights }: AIExplanationPanelProps) => {
  return (
    <Card className="bg-accent/20 border-primary/20">
      <CardContent className="p-6">
        <div className="flex gap-4">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Lightbulb className="h-5 w-5 text-primary" />
            </div>
          </div>
          <div className="space-y-2 flex-1">
            <h3 className="font-semibold text-foreground">AI Insights</h3>
            <div className="space-y-1.5">
              {insights.map((insight, idx) => (
                <p key={idx} className="text-sm text-muted-foreground leading-relaxed">
                  {insight}
                </p>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
