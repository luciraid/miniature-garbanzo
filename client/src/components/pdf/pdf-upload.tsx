import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { FileText, Upload, CheckCircle, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import type { ExtractedReportData } from "../../types/openai";

export default function PDFUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<ExtractedReportData | null>(null);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('pdf', file);
      formData.append('uploadedBy', 'default-technician-id'); // TODO: Get from authenticated session

      const response = await fetch('/api/pdf/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }

      return response.json();
    },
    onSuccess: (data) => {
      setExtractedData(data.extractedData);
      toast({
        title: "Success",
        description: "PDF processed successfully! Review the extracted data below.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to process PDF: " + error.message,
        variant: "destructive",
      });
    },
  });

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        toast({
          title: "Error",
          description: "Please select a PDF file",
          variant: "destructive",
        });
        return;
      }
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast({
          title: "Error", 
          description: "File size must be less than 10MB",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
    }
  }, [toast]);

  const handleUpload = () => {
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  const handleCreateReport = () => {
    if (extractedData) {
      // Navigate to new report page with pre-filled data
      const queryParams = new URLSearchParams();
      Object.entries(extractedData).forEach(([key, value]) => {
        if (value) queryParams.set(key, value.toString());
      });
      setLocation(`/new-report?${queryParams.toString()}`);
    }
  };

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        {!extractedData ? (
          <div className="space-y-6">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="h-8 w-8 text-red-500" />
              </div>
              <h3 className="text-lg font-medium mb-2">Upload PDF Report</h3>
              <p className="text-muted-foreground mb-4">AI will extract and auto-fill report fields</p>
              
              <Input 
                type="file" 
                accept=".pdf" 
                onChange={handleFileChange}
                className="hidden" 
                id="pdfFileInput"
                data-testid="input-pdf-file"
              />
              
              <Button 
                onClick={() => document.getElementById('pdfFileInput')?.click()}
                variant="outline"
                className="mb-4"
                data-testid="button-select-pdf"
              >
                <Upload className="h-4 w-4 mr-2" />
                Select PDF File
              </Button>
              
              <p className="text-xs text-muted-foreground">Maximum file size: 10MB</p>
            </div>

            {file && (
              <div className="bg-muted rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FileText className="h-5 w-5 text-red-500" />
                    <div>
                      <p className="text-sm font-medium" data-testid="text-filename">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button 
                    onClick={handleUpload}
                    disabled={uploadMutation.isPending}
                    data-testid="button-process-pdf"
                  >
                    {uploadMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        Process PDF
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-green-50 rounded-lg border border-green-200 p-4">
              <div className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-sm text-green-800">PDF processed successfully! Review the extracted data below.</span>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Extracted Data</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(extractedData).map(([key, value]) => (
                  value && (
                    <div key={key} className="bg-muted rounded-lg p-3" data-testid={`extracted-${key}`}>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </p>
                      <p className="text-sm font-medium">{value}</p>
                    </div>
                  )
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end space-x-4 pt-4 border-t border-border">
              <Button 
                variant="outline" 
                onClick={() => {
                  setFile(null);
                  setExtractedData(null);
                }}
                data-testid="button-upload-another"
              >
                Upload Another
              </Button>
              <Button 
                onClick={handleCreateReport}
                data-testid="button-create-from-pdf"
              >
                Create Report from Data
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
