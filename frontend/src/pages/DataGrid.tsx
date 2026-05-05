import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataGridSaved } from "@/components/datagrid/DataGridSaved";
import { DataGridCreate } from "@/components/datagrid/DataGridCreate";

const DataGrid = () => {
  return (
    <DashboardLayout>
      <div className="flex flex-col h-full">
        <div className="py-6">
          <h1 className="text-2xl font-semibold text-foreground mb-6">Data Grid</h1>
          
          <Tabs defaultValue="saved" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="create">Create</TabsTrigger>
              <TabsTrigger value="saved">Saved</TabsTrigger>
            </TabsList>
            
            <TabsContent value="create" className="mt-0">
              <DataGridCreate />
            </TabsContent>
            
            <TabsContent value="saved" className="mt-0">
              <DataGridSaved />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DataGrid;
