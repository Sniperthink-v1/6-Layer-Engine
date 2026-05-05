import { useState } from "react";
import { DataGridHeader } from "./DataGridHeader";
import { DataGridToolbar } from "./DataGridToolbar";
import { DataGridTable } from "./DataGridTable";
import { toast } from "sonner";

export const DataGridSaved = () => {
  const [selectedDataset, setSelectedDataset] = useState("sales");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCount, setFilterCount] = useState(0);
  const [selectedView, setSelectedView] = useState("default");

  const handleSaveView = () => {
    toast.success("View saved successfully");
  };

  const handleExport = () => {
    toast.success(`Exporting ${selectedDataset} data...`);
  };

  const handleColumnsClick = () => {
    toast.info("Column selector opening soon");
  };

  const handleFiltersClick = () => {
    toast.info("Filter builder opening soon");
  };

  const handleResetView = () => {
    setSearchQuery("");
    setFilterCount(0);
    setSelectedView("default");
    toast.success("View reset to default");
  };

  return (
    <div className="flex flex-col h-full">
      <DataGridHeader
        selectedDataset={selectedDataset}
        onDatasetChange={setSelectedDataset}
        onSaveView={handleSaveView}
        onExport={handleExport}
      />
      <DataGridToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filterCount={filterCount}
        onColumnsClick={handleColumnsClick}
        onFiltersClick={handleFiltersClick}
        selectedView={selectedView}
        onViewChange={setSelectedView}
        onResetView={handleResetView}
      />
      <DataGridTable dataset={selectedDataset} searchQuery={searchQuery} />
    </div>
  );
};
