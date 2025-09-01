import AISearch from "@/components/search/ai-search";

export default function AISearchPage() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4">
        <div>
          <h2 className="text-2xl font-semibold">AI Search</h2>
          <p className="text-muted-foreground">Search reports using natural language queries.</p>
        </div>
      </header>

      {/* Search Content */}
      <div className="flex-1 overflow-auto p-6">
        <AISearch />
      </div>
    </div>
  );
}
