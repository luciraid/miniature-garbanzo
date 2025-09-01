import ReportForm from "@/components/reports/report-form";

export default function NewReport() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4">
        <div>
          <h2 className="text-2xl font-semibold">Create New Workshop Report</h2>
          <p className="text-muted-foreground">Fill in the details for the new workshop report.</p>
        </div>
      </header>

      {/* Form Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-card rounded-lg border border-border p-6">
            <ReportForm />
          </div>
        </div>
      </div>
    </div>
  );
}
