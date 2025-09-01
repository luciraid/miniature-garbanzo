export interface ExtractedReportData {
  partNumber?: string;
  serialNumber?: string;
  aircraftType?: string;
  component?: string;
  findings?: string;
  exitReason?: "repairable" | "beyond_repair" | "serviceable" | "needs_review";
  priority?: "normal" | "high" | "urgent";
  additionalNotes?: string;
  date?: string;
}
