import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("technician"),
});

export const exitReasonEnum = pgEnum("exit_reason", [
  "repairable",
  "beyond_repair", 
  "serviceable",
  "needs_review"
]);

export const priorityEnum = pgEnum("priority", [
  "normal",
  "high", 
  "urgent"
]);

export const statusEnum = pgEnum("status", [
  "draft",
  "under_review",
  "completed",
  "archived"
]);

export const reports = pgTable("reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reportNumber: text("report_number").notNull().unique(),
  date: timestamp("date").notNull(),
  technicianId: varchar("technician_id").notNull().references(() => users.id),
  partNumber: text("part_number").notNull(),
  serialNumber: text("serial_number").notNull(),
  aircraftType: text("aircraft_type").notNull(),
  component: text("component").notNull(),
  findings: text("findings").notNull(),
  exitReason: exitReasonEnum("exit_reason").notNull(),
  priority: priorityEnum("priority").notNull().default("normal"),
  status: statusEnum("status").notNull().default("draft"),
  additionalNotes: text("additional_notes"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

export const pdfImports = pgTable("pdf_imports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  originalContent: text("original_content").notNull(),
  extractedData: text("extracted_data").notNull(), // JSON string
  reportId: varchar("report_id").references(() => reports.id),
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  reportNumber: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPdfImportSchema = createInsertSchema(pdfImports).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reports.$inferSelect;
export type InsertPdfImport = z.infer<typeof insertPdfImportSchema>;
export type PdfImport = typeof pdfImports.$inferSelect;

// Extended schemas for frontend forms
export const createReportSchema = insertReportSchema.extend({
  date: z.string().min(1, "Date is required"),
});

export const searchQuerySchema = z.object({
  query: z.string().min(1, "Search query is required"),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
export type SearchQueryInput = z.infer<typeof searchQuerySchema>;
