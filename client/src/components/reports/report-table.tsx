import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Eye, Edit, Trash2, FileText, Plus } from "lucide-react";
import { Link } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Report } from "@shared/schema";

interface ReportTableProps {
  reports: Report[];
  isLoading: boolean;
  showPagination?: boolean;
}

export default function ReportTable({ reports, isLoading, showPagination = true }: ReportTableProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deleteReportMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/reports/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/stats"] });
      toast({
        title: "Success",
        description: "Report deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete report: " + error.message,
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (exitReason: string) => {
    const statusMap = {
      repairable: { label: "Repairable", variant: "default" as const, color: "bg-green-100 text-green-800" },
      beyond_repair: { label: "Beyond Repair", variant: "destructive" as const, color: "bg-red-100 text-red-800" },
      serviceable: { label: "Serviceable", variant: "secondary" as const, color: "bg-blue-100 text-blue-800" },
      needs_review: { label: "Needs Review", variant: "outline" as const, color: "bg-yellow-100 text-yellow-800" },
    };
    
    const status = statusMap[exitReason as keyof typeof statusMap] || statusMap.needs_review;
    return (
      <Badge className={`${status.color} border-0`}>
        {status.label}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Report ID</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Part Number</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Aircraft</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {[...Array(3)].map((_, i) => (
              <tr key={i} className="border-b border-border">
                <td className="p-4"><Skeleton className="h-4 w-24" /></td>
                <td className="p-4"><Skeleton className="h-4 w-20" /></td>
                <td className="p-4"><Skeleton className="h-4 w-32" /></td>
                <td className="p-4"><Skeleton className="h-4 w-16" /></td>
                <td className="p-4"><Skeleton className="h-4 w-20" /></td>
                <td className="p-4"><Skeleton className="h-4 w-16" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div className="p-8 text-center">
        <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-medium mb-2">No reports found</h3>
        <p className="text-muted-foreground mb-4">Create your first workshop report to get started.</p>
        <Link href="/new-report">
          <Button data-testid="button-create-first-report">
            <Plus className="h-4 w-4 mr-2" />
            Create Report
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-muted/50">
          <tr>
            <th className="text-left p-4 text-sm font-medium text-muted-foreground">Report ID</th>
            <th className="text-left p-4 text-sm font-medium text-muted-foreground">Part Number</th>
            <th className="text-left p-4 text-sm font-medium text-muted-foreground">Aircraft</th>
            <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
            <th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th>
            <th className="text-left p-4 text-sm font-medium text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr key={report.id} className="border-b border-border" data-testid={`row-report-${report.id}`}>
              <td className="p-4">
                <span className="font-mono text-sm text-primary" data-testid={`text-report-number-${report.id}`}>
                  {report.reportNumber}
                </span>
              </td>
              <td className="p-4">
                <span className="font-mono text-sm" data-testid={`text-part-number-${report.id}`}>
                  {report.partNumber}
                </span>
              </td>
              <td className="p-4">
                <span className="text-sm" data-testid={`text-aircraft-${report.id}`}>
                  {report.aircraftType} {report.component}
                </span>
              </td>
              <td className="p-4" data-testid={`status-${report.id}`}>
                {getStatusBadge(report.exitReason)}
              </td>
              <td className="p-4">
                <span className="text-sm text-muted-foreground" data-testid={`text-date-${report.id}`}>
                  {new Date(report.date).toLocaleDateString()}
                </span>
              </td>
              <td className="p-4">
                <div className="flex items-center space-x-2">
                  <Button size="sm" variant="ghost" data-testid={`button-view-${report.id}`}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" data-testid={`button-edit-${report.id}`}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => deleteReportMutation.mutate(report.id)}
                    disabled={deleteReportMutation.isPending}
                    data-testid={`button-delete-${report.id}`}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
