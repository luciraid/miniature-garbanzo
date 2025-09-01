import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY || "default_key"
});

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

export async function extractDataFromPDF(pdfText: string): Promise<ExtractedReportData> {
  try {
    const prompt = `
You are an expert at extracting structured data from workshop reports. 
Analyze the following PDF text content and extract relevant information for a workshop report.

PDF Content:
${pdfText}

Extract the following information and respond with valid JSON:
{
  "partNumber": "XX-XXXXX-XX format if found",
  "serialNumber": "serial number if found", 
  "aircraftType": "aircraft type/model if mentioned",
  "component": "component or part description",
  "findings": "inspection findings or defects found",
  "exitReason": "repairable|beyond_repair|serviceable|needs_review based on conclusions",
  "priority": "normal|high|urgent based on severity",
  "additionalNotes": "any other relevant notes",
  "date": "YYYY-MM-DD format if a date is mentioned"
}

Only include fields where you can extract meaningful information. Use null for fields you cannot determine.
`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert at extracting structured data from technical workshop reports. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
    });

    const extractedData = JSON.parse(response.choices[0].message.content || "{}");
    
    // Clean up and validate the extracted data
    return {
      partNumber: extractedData.partNumber || undefined,
      serialNumber: extractedData.serialNumber || undefined,
      aircraftType: extractedData.aircraftType || undefined,
      component: extractedData.component || undefined,
      findings: extractedData.findings || undefined,
      exitReason: extractedData.exitReason || undefined,
      priority: extractedData.priority || "normal",
      additionalNotes: extractedData.additionalNotes || undefined,
      date: extractedData.date || undefined,
    };
  } catch (error) {
    console.error("Error extracting data from PDF:", error);
    throw new Error("Failed to extract data from PDF: " + (error as Error).message);
  }
}

export async function translateNaturalLanguageToSQL(query: string): Promise<string> {
  try {
    const prompt = `
You are an expert SQL query generator for a workshop reports database.
Convert the following natural language query into a PostgreSQL SQL query.

Database Schema:
- Table: reports
- Columns: id, report_number, date, technician_id, part_number, serial_number, aircraft_type, component, findings, exit_reason, priority, status, additional_notes, created_at, updated_at
- exit_reason values: 'repairable', 'beyond_repair', 'serviceable', 'needs_review'
- priority values: 'normal', 'high', 'urgent'
- status values: 'draft', 'under_review', 'completed', 'archived'

Natural Language Query: "${query}"

Generate a SQL query that matches this request. Respond with valid JSON containing the SQL:
{
  "sql": "SELECT * FROM reports WHERE ...",
  "explanation": "Brief explanation of what the query does"
}
`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert SQL query generator. Always respond with valid JSON containing a PostgreSQL query."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.sql || "SELECT * FROM reports ORDER BY created_at DESC LIMIT 50";
  } catch (error) {
    console.error("Error translating natural language to SQL:", error);
    throw new Error("Failed to translate query to SQL: " + (error as Error).message);
  }
}
