import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Eye, Calendar, Sparkles } from "lucide-react";

interface ReportCardProps {
  title: string;
  description: string;
  lastGenerated?: string;
  frequency?: string;
  isNew?: boolean;
  onView: () => void;
  onDownload: () => void;
}

export const ReportCard = ({
  title,
  description,
  lastGenerated,
  frequency,
  isNew = false,
  onView,
  onDownload,
}: ReportCardProps) => {
  return (
    <Card className="hover:shadow-md transition-all duration-200 border-border/50 hover:border-primary/30 relative overflow-hidden group">
      {/* New Badge */}
      {isNew && (
        <div className="absolute top-3 right-3 z-10">
          <Badge className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-0 shadow-sm animate-pulse">
            <Sparkles className="h-3 w-3 mr-1" />
            New
          </Badge>
        </div>
      )}
      
      {/* Highlight gradient for new items */}
      {isNew && (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
      )}
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isNew ? "bg-primary/15" : "bg-primary/10"} transition-colors group-hover:bg-primary/20`}>
              <FileText className={`h-5 w-5 ${isNew ? "text-primary" : "text-primary"}`} />
            </div>
            <div className="pr-12">
              <CardTitle className="text-base font-semibold text-text-primary">
                {title}
              </CardTitle>
              {frequency && (
                <Badge variant="outline" className="mt-1 text-xs">
                  {frequency}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-text-secondary line-clamp-2">{description}</p>
        
        {lastGenerated && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>Last generated: {lastGenerated}</span>
          </div>
        )}
        
        <div className="flex gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={onView} className="flex-1">
            <Eye className="h-4 w-4 mr-1" />
            View
          </Button>
          <Button variant="outline" size="sm" onClick={onDownload} className="flex-1">
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
