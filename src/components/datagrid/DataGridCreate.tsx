import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Save, Plus } from "lucide-react";
import { FieldSelector } from "./FieldSelector";
import { CreateTableCanvas } from "./CreateTableCanvas";
import { SaveTableDialog } from "./SaveTableDialog";
import { toast } from "sonner";

export const DataGridCreate = () => {
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);

  const handleFieldToggle = (fieldId: string) => {
    setSelectedFields((prev) =>
      prev.includes(fieldId)
        ? prev.filter((id) => id !== fieldId)
        : [...prev, fieldId]
    );
  };

  const handleSaveTable = (name: string, description: string) => {
    toast.success(`Table "${name}" saved successfully`);
    setIsSaveDialogOpen(false);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Build Table</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Select fields to create your custom table. Start by choosing columns from the left panel.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => setIsPanelOpen(!isPanelOpen)}
            variant="outline"
            className="gap-2"
          >
            <Plus size={16} />
            Add Fields
          </Button>
          <Button
            onClick={() => setIsSaveDialogOpen(true)}
            disabled={selectedFields.length === 0}
            className="gap-2"
          >
            <Save size={16} />
            Save Table
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex gap-6 flex-1 min-h-0">
        {/* Field Selector Panel */}
        {isPanelOpen && (
          <div className="w-80 flex-shrink-0">
            <FieldSelector
              selectedFields={selectedFields}
              onFieldToggle={handleFieldToggle}
            />
          </div>
        )}

        {/* Table Canvas */}
        <div className="flex-1 min-w-0">
          <CreateTableCanvas selectedFields={selectedFields} />
        </div>
      </div>

      {/* Save Dialog */}
      <SaveTableDialog
        open={isSaveDialogOpen}
        onOpenChange={setIsSaveDialogOpen}
        onSave={handleSaveTable}
      />
    </div>
  );
};
