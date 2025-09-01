import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { path: "/", label: "Dashboard", icon: "fas fa-tachometer-alt" },
    { path: "/reports", label: "All Reports", icon: "fas fa-file-alt" },
    { path: "/new-report", label: "New Report", icon: "fas fa-plus-circle" },
    { path: "/pdf-import", label: "PDF Import", icon: "fas fa-upload" },
    { path: "/ai-search", label: "AI Search", icon: "fas fa-search" },
  ];

  return (
    <aside className="w-64 bg-card border-r border-border flex flex-col" data-testid="sidebar">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-wrench text-primary-foreground text-sm"></i>
          </div>
          <div>
            <h1 className="font-semibold text-lg">Workshop Reports</h1>
            <p className="text-xs text-muted-foreground">Automation System</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <Link
                href={item.path}
                className={cn(
                  "flex items-center space-x-3 px-3 py-2 rounded-md transition-colors",
                  location === item.path
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
                data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <i className={`${item.icon} text-sm`}></i>
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
            <i className="fas fa-user text-muted-foreground text-sm"></i>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium" data-testid="user-name">John Technician</p>
            <p className="text-xs text-muted-foreground">Lead Technician</p>
          </div>
          <button className="text-muted-foreground hover:text-foreground" data-testid="button-settings">
            <i className="fas fa-cog text-sm"></i>
          </button>
        </div>
      </div>
    </aside>
  );
}
