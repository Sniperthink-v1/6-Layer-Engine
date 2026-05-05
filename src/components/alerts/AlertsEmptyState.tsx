import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export const AlertsEmptyState = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="rounded-full bg-green-100 p-6 mb-6">
        <CheckCircle2 className="h-16 w-16 text-green-600" />
      </div>
      <h3 className="text-xl font-semibold text-foreground mb-2">
        No active alerts right now
      </h3>
      <p className="text-sm text-muted-foreground mb-6 text-center max-w-md">
        Your business is running smoothly. We'll notify you when something needs your attention.
      </p>
      <Button variant="outline">
        View Historical Alerts
      </Button>
    </div>
  );
};
