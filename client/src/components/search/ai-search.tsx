import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Search, Bot, Loader2 } from "lucide-react";
import ReportTable from "@/components/reports/report-table";

interface SearchResult {
  query: string;
  sql: string;
  results: any[];
}

export default function AISearch() {
  const [query, setQuery] = useState("");
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const { toast } = useToast();

  const searchMutation = useMutation({
    mutationFn: async (searchQuery: string) => {
      const response = await apiRequest("POST", "/api/reports/ai-search", { query: searchQuery });
      return response.json();
    },
    onSuccess: (data) => {
      setSearchResult(data);
      toast({
        title: "Search Complete",
        description: `Found ${data.results.length} matching reports`,
      });
    },
    onError: (error) => {
      toast({
        title: "Search Failed",
        description: "Failed to process search query: " + error.message,
        variant: "destructive",
      });
    },
  });

  const handleSearch = () => {
    if (query.trim()) {
      searchMutation.mutate(query.trim());
    }
  };

  const exampleQueries = [
    "Show me all reports for A320 landing gear beyond repair in December 2024",
    "Find all high priority reports from this week",
    "List all Boeing 737 engine mount reports that are repairable",
    "Show me reports with serial numbers containing '12345'",
    "Find all reports marked as needs review"
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Search Interface */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bot className="h-5 w-5" />
            <span>Natural Language Search</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-4">
            <Input
              placeholder="Ask about your reports in plain English..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
              data-testid="input-ai-search-query"
            />
            <Button 
              onClick={handleSearch}
              disabled={searchMutation.isPending || !query.trim()}
              data-testid="button-search"
            >
              {searchMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              Search
            </Button>
          </div>

          {/* Example Queries */}
          <div>
            <p className="text-sm text-muted-foreground mb-2">Example queries:</p>
            <div className="flex flex-wrap gap-2">
              {exampleQueries.map((example, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => setQuery(example)}
                  className="text-xs"
                  data-testid={`button-example-${index}`}
                >
                  {example}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      {searchResult && (
        <div className="space-y-6">
          {/* Generated SQL Query */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Generated SQL Query</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={searchResult.sql}
                readOnly
                className="font-mono text-sm bg-muted"
                rows={3}
                data-testid="textarea-generated-sql"
              />
            </CardContent>
          </Card>

          {/* Results */}
          <Card>
            <CardHeader>
              <CardTitle>
                Search Results ({searchResult.results.length} found)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {searchResult.results.length > 0 ? (
                <ReportTable 
                  reports={searchResult.results} 
                  isLoading={false} 
                  showPagination={false}
                />
              ) : (
                <div className="p-8 text-center">
                  <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Results Found</h3>
                  <p className="text-muted-foreground">No reports match your search criteria. Try adjusting your query.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
