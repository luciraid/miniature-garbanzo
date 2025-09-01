import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createReportSchema, type CreateReportInput } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface ReportFormProps {
  initialData?: Partial<CreateReportInput>;
  isEdit?: boolean;
  reportId?: string;
}

export default function ReportForm({ initialData, isEdit = false, reportId }: ReportFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const form = useForm<CreateReportInput>({
    resolver: zodResolver(createReportSchema),
    defaultValues: {
      date: initialData?.date || new Date().toISOString().split('T')[0],
      partNumber: initialData?.partNumber || "",
      serialNumber: initialData?.serialNumber || "",
      aircraftType: initialData?.aircraftType || "",
      component: initialData?.component || "",
      findings: initialData?.findings || "",
      exitReason: initialData?.exitReason || undefined,
      priority: initialData?.priority || "normal",
      additionalNotes: initialData?.additionalNotes || "",
      technicianId: "default-technician-id", // TODO: Get from authenticated session
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: CreateReportInput) => {
      if (isEdit && reportId) {
        return await apiRequest("PUT", `/api/reports/${reportId}`, data);
      } else {
        return await apiRequest("POST", "/api/reports", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/stats"] });
      toast({
        title: "Success",
        description: `Report ${isEdit ? "updated" : "created"} successfully`,
      });
      setLocation("/reports");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to ${isEdit ? "update" : "create"} report: ` + error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateReportInput) => {
    createMutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="form-report">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Report Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} data-testid="input-date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="partNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Part Number</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    placeholder="XX-XXXXX-XX" 
                    className="font-mono"
                    data-testid="input-part-number"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="serialNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Serial Number</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    placeholder="Enter serial number" 
                    className="font-mono"
                    data-testid="input-serial-number"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="aircraftType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Aircraft Type</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-aircraft-type">
                      <SelectValue placeholder="Select aircraft type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="A320">Airbus A320</SelectItem>
                    <SelectItem value="A330">Airbus A330</SelectItem>
                    <SelectItem value="A350">Airbus A350</SelectItem>
                    <SelectItem value="B737">Boeing 737</SelectItem>
                    <SelectItem value="B777">Boeing 777</SelectItem>
                    <SelectItem value="B787">Boeing 787</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="component"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Component</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    placeholder="e.g., Landing Gear, Engine Mount"
                    data-testid="input-component"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="exitReason"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Exit Reason</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-exit-reason">
                      <SelectValue placeholder="Select exit reason" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="repairable">Repairable</SelectItem>
                    <SelectItem value="beyond_repair">Beyond Repair</SelectItem>
                    <SelectItem value="serviceable">Serviceable</SelectItem>
                    <SelectItem value="needs_review">Needs Review</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Priority</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-priority">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="findings"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Findings</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Describe the inspection findings..." 
                  className="h-24"
                  data-testid="textarea-findings"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="additionalNotes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Additional Notes</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  value={field.value || ''}
                  placeholder="Any additional notes or recommendations..." 
                  className="h-20"
                  data-testid="textarea-notes"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-border">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => setLocation("/reports")}
            data-testid="button-cancel"
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={createMutation.isPending}
            data-testid="button-submit"
          >
            {createMutation.isPending ? "Saving..." : (isEdit ? "Update Report" : "Create Report")}
          </Button>
        </div>
      </form>
    </Form>
  );
}
