import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertReportSchema, createReportSchema, searchQuerySchema } from "@shared/schema";
import { extractDataFromPDF, translateNaturalLanguageToSQL } from "./services/openai";
import multer from "multer";
import { sql } from "drizzle-orm";
import { db } from "./db";

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get report statistics - Must be before /:id route
  app.get("/api/reports/stats", async (req, res) => {
    try {
      const stats = await storage.getReportStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching report stats:", error);
      res.status(500).json({ message: "Failed to fetch report statistics" });
    }
  });

  // Search reports - Must be before /:id route
  app.get("/api/reports/search", async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== "string") {
        return res.status(400).json({ message: "Search query is required" });
      }

      const reports = await storage.searchReports(q);
      res.json(reports);
    } catch (error) {
      console.error("Error searching reports:", error);
      res.status(500).json({ message: "Failed to search reports" });
    }
  });

  // Get all reports
  app.get("/api/reports", async (req, res) => {
    try {
      const reports = await storage.getAllReports();
      res.json(reports);
    } catch (error) {
      console.error("Error fetching reports:", error);
      res.status(500).json({ message: "Failed to fetch reports" });
    }
  });

  // Get report by ID
  app.get("/api/reports/:id", async (req, res) => {
    try {
      const report = await storage.getReportById(req.params.id);
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }
      res.json(report);
    } catch (error) {
      console.error("Error fetching report:", error);
      res.status(500).json({ message: "Failed to fetch report" });
    }
  });

  // Create new report
  app.post("/api/reports", async (req, res) => {
    try {
      const validatedData = createReportSchema.parse(req.body);
      
      // Convert string date to Date object
      const reportData = {
        ...validatedData,
        date: new Date(validatedData.date),
        technicianId: req.body.technicianId || "default-technician-id", // TODO: Get from authenticated session
      };

      const report = await storage.createReport(reportData);
      res.status(201).json(report);
    } catch (error) {
      console.error("Error creating report:", error);
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid report data", errors: (error as any).issues });
      }
      res.status(500).json({ message: "Failed to create report" });
    }
  });

  // Update report
  app.put("/api/reports/:id", async (req, res) => {
    try {
      const validatedData = createReportSchema.partial().parse(req.body);
      
      // Convert string date to Date object if provided
      const updateData: any = { ...validatedData };
      if (updateData.date) {
        updateData.date = new Date(updateData.date);
      }

      const report = await storage.updateReport(req.params.id, updateData);
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }
      res.json(report);
    } catch (error) {
      console.error("Error updating report:", error);
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid report data", errors: (error as any).issues });
      }
      res.status(500).json({ message: "Failed to update report" });
    }
  });

  // Delete report
  app.delete("/api/reports/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteReport(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Report not found" });
      }
      res.json({ message: "Report deleted successfully" });
    } catch (error) {
      console.error("Error deleting report:", error);
      res.status(500).json({ message: "Failed to delete report" });
    }
  });


  // AI-powered natural language search
  app.post("/api/reports/ai-search", async (req, res) => {
    try {
      const { query } = searchQuerySchema.parse(req.body);
      
      // Translate natural language to SQL
      const sqlQuery = await translateNaturalLanguageToSQL(query);
      
      // Execute the generated SQL query
      const results = await db.execute(sql.raw(sqlQuery));
      
      res.json({
        query,
        sql: sqlQuery,
        results: results.rows,
      });
    } catch (error) {
      console.error("Error in AI search:", error);
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid search query", errors: (error as any).issues });
      }
      res.status(500).json({ message: "Failed to process AI search query" });
    }
  });

  // PDF upload and parsing
  app.post("/api/pdf/upload", upload.single('pdf'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No PDF file uploaded" });
      }

      // Convert PDF buffer to text (simplified - in production you'd use a PDF parsing library)
      const pdfText = req.file.buffer.toString('utf-8');
      
      // Extract structured data using AI
      const extractedData = await extractDataFromPDF(pdfText);
      
      // Save PDF import record
      const pdfImport = await storage.createPdfImport({
        filename: req.file.originalname,
        originalContent: pdfText,
        extractedData: JSON.stringify(extractedData),
        uploadedBy: req.body.uploadedBy || "default-technician-id", // TODO: Get from authenticated session
      });

      res.json({
        importId: pdfImport.id,
        extractedData,
        message: "PDF processed successfully"
      });
    } catch (error) {
      console.error("Error processing PDF:", error);
      res.status(500).json({ message: "Failed to process PDF: " + (error instanceof Error ? error.message : 'Unknown error') });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
