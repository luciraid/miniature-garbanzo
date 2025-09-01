import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Clock, XCircle, CheckCircle } from "lucide-react";

interface StatsCardsProps {
  stats?: {
    totalReports: number;
    pendingReports: number;
    beyondRepair: number;
    repairable: number;
  };
  isLoading: boolean;
}

export default function StatsCards({ stats, isLoading }: StatsCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-card p-6 rounded-lg border border-border">
            <Skeleton className="h-4 w-20 mb-2" />
            <Skeleton className="h-8 w-16 mb-4" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Reports",
      value: stats?.totalReports || 0,
      icon: FileText,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      trend: "+12%",
      trendColor: "text-green-600",
      testId: "stat-total-reports"
    },
    {
      title: "Pending Review", 
      value: stats?.pendingReports || 0,
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
      trend: "+3",
      trendColor: "text-red-600",
      testId: "stat-pending-reports"
    },
    {
      title: "Beyond Repair",
      value: stats?.beyondRepair || 0,
      icon: XCircle,
      color: "text-red-600", 
      bgColor: "bg-red-100",
      trend: "+5",
      trendColor: "text-red-600",
      testId: "stat-beyond-repair"
    },
    {
      title: "Repairable",
      value: stats?.repairable || 0,
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-100", 
      trend: "+8%",
      trendColor: "text-green-600",
      testId: "stat-repairable"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.title} className="bg-card p-6 rounded-lg border border-border" data-testid={card.testId}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">{card.title}</p>
                <p className="text-3xl font-bold mt-1" data-testid={`${card.testId}-value`}>
                  {card.value}
                </p>
              </div>
              <div className={`w-12 h-12 ${card.bgColor} rounded-lg flex items-center justify-center`}>
                <Icon className={`h-6 w-6 ${card.color}`} />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className={card.trendColor}>↗ {card.trend}</span>
              <span className="text-muted-foreground ml-2">vs last month</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
