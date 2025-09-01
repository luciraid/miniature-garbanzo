import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ReportTable from "@/components/reports/report-table";
import { Link } from "wouter";
import { Plus, Search } from "lucide-react";
import { useState } from "react";
import type { Report } from "@shared/schema";

export default function Reports() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: reports = [], isLoading } = useQuery<Report[]>({
    queryKey: ["/api/reports"],
  });

  const { data: searchResults = [], isLoading: searchLoading } = useQuery<Report[]>({
    queryKey: ["/api/reports/search", searchQuery],
    enabled: searchQuery.length > 0,
  });

  const displayReports = searchQuery.length > 0 ? searchResults : reports;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">All Reports</h2>
            <p className="text-muted-foreground">Manage and review workshop reports.</p>
          </div>
          <div className="flex items-center space-x-4">
            {/* Search Bar */}
            <div className="relative">
              <Input 
                type="text" 
                placeholder="Search reports..." 
                className="w-80 pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-reports"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            
            <Link href="/new-report">
              <Button data-testid="button-new-report">
                <Plus className="h-4 w-4 mr-2" />
                New Report
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Reports Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="bg-card rounded-lg border border-border">
          <div className="p-6 border-b border-border">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                {searchQuery ? `Search Results for "${searchQuery}"` : "Workshop Reports"}
              </h3>
              <div className="text-sm text-muted-foreground">
                {displayReports.length} report{displayReports.length !== 1 ? 's' : ''} found
              </div>
            </div>
          </div>
          <ReportTable 
            reports={displayReports} 
            isLoading={isLoading || searchLoading} 
            showPagination={true}
          />
        </div>
      </div>
    </div>
  );
}
