import { useQuery } from "@tanstack/react-query";
import StatsCards from "@/components/reports/stats-cards";
import ReportTable from "@/components/reports/report-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { Search, Plus, Upload, Bot } from "lucide-react";
import { useState } from "react";
import type { Report } from "@shared/schema";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: reports = [], isLoading: reportsLoading } = useQuery<Report[]>({
    queryKey: ["/api/reports"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<{
    totalReports: number;
    pendingReports: number;
    beyondRepair: number;
    repairable: number;
  }>({
    queryKey: ["/api/reports/stats"],
  });

  // Get recent reports (last 5)
  const recentReports = reports.slice(0, 5);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Dashboard</h2>
            <p className="text-muted-foreground">Welcome back! Here's your workshop overview.</p>
          </div>
          <div className="flex items-center space-x-4">
            {/* Search Bar */}
            <div className="relative">
              <Input 
                type="text" 
                placeholder="Search reports or ask AI..." 
                className="w-80 pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search"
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

      {/* Dashboard Content */}
      <div className="flex-1 overflow-auto p-6">
        {/* Stats Cards */}
        <div className="mb-8">
          <StatsCards stats={stats} isLoading={statsLoading} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Reports */}
          <div className="lg:col-span-2">
            <div className="bg-card rounded-lg border border-border">
              <div className="p-6 border-b border-border">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Recent Reports</h3>
                  <Link href="/reports">
                    <Button variant="ghost" size="sm" data-testid="button-view-all">
                      View All
                    </Button>
                  </Link>
                </div>
              </div>
              <ReportTable reports={recentReports} isLoading={reportsLoading} showPagination={false} />
            </div>
          </div>

          {/* Quick Actions & Activity */}
          <div className="space-y-6">
            {/* Quick Actions Card */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link href="/new-report" className="block">
                  <Button className="w-full" data-testid="button-create-report">
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Report
                  </Button>
                </Link>
                <Link href="/pdf-import" className="block">
                  <Button variant="secondary" className="w-full" data-testid="button-upload-pdf">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload PDF Report
                  </Button>
                </Link>
                <Link href="/ai-search" className="block">
                  <Button variant="outline" className="w-full" data-testid="button-ai-search">
                    <Bot className="h-4 w-4 mr-2" />
                    AI Search
                  </Button>
                </Link>
              </div>
            </div>

            {/* AI Assistant Card */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold mb-4">AI Assistant</h3>
              <div className="space-y-4">
                <div className="bg-muted rounded-md p-3">
                  <p className="text-sm text-muted-foreground mb-2">Try asking:</p>
                  <p className="text-sm">"Show me all A320 landing gear reports from last month"</p>
                </div>
                <div className="relative">
                  <Input 
                    type="text" 
                    placeholder="Ask AI about your reports..." 
                    className="pr-10"
                    data-testid="input-ai-query"
                  />
                  <Button size="sm" variant="ghost" className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0" data-testid="button-submit-ai-query">
                    <i className="fas fa-paper-plane text-sm"></i>
                  </Button>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm">Report system initialized</p>
                    <p className="text-xs text-muted-foreground">System ready for use</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
