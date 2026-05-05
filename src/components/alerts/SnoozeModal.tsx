import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

interface SnoozeModalProps {
  open: boolean;
  onClose: () => void;
  onSnooze: (duration: string) => void;
}

export const SnoozeModal = ({ open, onClose, onSnooze }: SnoozeModalProps) => {
  const [customDate, setCustomDate] = useState("");

  const snoozeDurations = [
    { label: "1 day", value: "1 day" },
    { label: "3 days", value: "3 days" },
    { label: "1 week", value: "1 week" },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[360px]">
        <DialogHeader>
          <DialogTitle>Snooze Alert</DialogTitle>
          <DialogDescription>
            Choose how long to snooze this alert
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-3">
          {snoozeDurations.map((duration) => (
            <Button
              key={duration.value}
              variant="outline"
              className="w-full justify-start"
              onClick={() => {
                onSnooze(duration.value);
                onClose();
              }}
            >
              {duration.label}
            </Button>
          ))}

          <div className="pt-2 space-y-2">
            <Label htmlFor="customDate">Custom date</Label>
            <div className="flex gap-2">
              <Input
                id="customDate"
                type="date"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="flex-1"
              />
              <Button
                onClick={() => {
                  if (customDate) {
                    onSnooze(customDate);
                    onClose();
                  }
                }}
                disabled={!customDate}
              >
                Set
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
