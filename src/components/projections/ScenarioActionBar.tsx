import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RotateCcw, Save, GitCompare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ScenarioActionBarProps {
  onReset: () => void;
  onSave: (name: string) => void;
  onCompare: () => void;
  hasChanges: boolean;
}

export const ScenarioActionBar = ({
  onReset,
  onSave,
  onCompare,
  hasChanges,
}: ScenarioActionBarProps) => {
  const [scenarioName, setScenarioName] = useState("Untitled Scenario");
  const [isVisible, setIsVisible] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const handleScroll = () => {
      const scrollableElement = document.querySelector('main.overflow-auto');
      if (!scrollableElement) return;

      const { scrollTop, scrollHeight, clientHeight } = scrollableElement;
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 100;
      setIsVisible(isNearBottom);
    };

    const scrollableElement = document.querySelector('main.overflow-auto');
    if (scrollableElement) {
      scrollableElement.addEventListener('scroll', handleScroll);
      handleScroll(); // Check initial state
    }

    return () => {
      if (scrollableElement) {
        scrollableElement.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  const handleSave = () => {
    if (!scenarioName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a scenario name before saving.",
        variant: "destructive",
      });
      return;
    }
    onSave(scenarioName);
    toast({
      title: "Scenario Saved",
      description: `"${scenarioName}" has been saved successfully.`,
    });
  };

  return (
    <div 
      className={`fixed bottom-0 right-0 z-40 bg-card border-t border-border px-6 py-4 transition-all duration-300 ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
      }`}
      style={{ 
        left: 'var(--sidebar-width, 260px)',
        width: 'calc(100% - var(--sidebar-width, 260px))'
      }}
    >
      <div className="flex items-center justify-between">
        {/* Scenario Name Input */}
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Scenario Name:</span>
          <Input
            value={scenarioName}
            onChange={(e) => setScenarioName(e.target.value)}
            placeholder="Enter scenario name..."
            className="w-64 h-9"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            onClick={onReset}
            disabled={!hasChanges}
            className="gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </Button>
          <Button
            variant="default"
            onClick={handleSave}
            disabled={!hasChanges}
            className="gap-2"
          >
            <Save className="w-4 h-4" />
            Save Scenario
          </Button>
          <Button
            variant="outline"
            onClick={onCompare}
            className="gap-2"
          >
            <GitCompare className="w-4 h-4" />
            Compare Scenarios
          </Button>
        </div>
      </div>
    </div>
  );
};
