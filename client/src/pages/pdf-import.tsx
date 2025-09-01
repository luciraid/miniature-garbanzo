import PDFUpload from "@/components/pdf/pdf-upload";

export default function PDFImport() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4">
        <div>
          <h2 className="text-2xl font-semibold">Import PDF Report</h2>
          <p className="text-muted-foreground">Upload a PDF report and let AI extract the data automatically.</p>
        </div>
      </header>

      {/* Upload Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-2xl mx-auto">
          <PDFUpload />
        </div>
      </div>
    </div>
  );
}
