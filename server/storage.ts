import { 
  users, 
  reports, 
  pdfImports,
  type User, 
  type InsertUser,
  type Report,
  type InsertReport,
  type PdfImport,
  type InsertPdfImport
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Reports
  getAllReports(): Promise<Report[]>;
  getReportById(id: string): Promise<Report | undefined>;
  getReportsByTechnician(technicianId: string): Promise<Report[]>;
  createReport(report: InsertReport): Promise<Report>;
  updateReport(id: string, report: Partial<InsertReport>): Promise<Report | undefined>;
  deleteReport(id: string): Promise<boolean>;
  searchReports(query: string): Promise<Report[]>;
  getReportStats(): Promise<{
    totalReports: number;
    pendingReports: number;
    beyondRepair: number;
    repairable: number;
  }>;

  // PDF Imports
  createPdfImport(pdfImport: InsertPdfImport): Promise<PdfImport>;
  getPdfImportsByUser(userId: string): Promise<PdfImport[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Reports
  async getAllReports(): Promise<Report[]> {
    return await db
      .select()
      .from(reports)
      .orderBy(desc(reports.createdAt));
  }

  async getReportById(id: string): Promise<Report | undefined> {
    const [report] = await db.select().from(reports).where(eq(reports.id, id));
    return report || undefined;
  }

  async getReportsByTechnician(technicianId: string): Promise<Report[]> {
    return await db
      .select()
      .from(reports)
      .where(eq(reports.technicianId, technicianId))
      .orderBy(desc(reports.createdAt));
  }

  async createReport(insertReport: InsertReport): Promise<Report> {
    // Generate report number
    const reportCount = await db.select({ count: sql<number>`count(*)` }).from(reports);
    const reportNumber = `WR-${new Date().getFullYear()}-${String(reportCount[0].count + 1).padStart(3, '0')}`;
    
    const [report] = await db
      .insert(reports)
      .values({
        ...insertReport,
        reportNumber,
        updatedAt: sql`now()`,
      })
      .returning();
    return report;
  }

  async updateReport(id: string, updateData: Partial<InsertReport>): Promise<Report | undefined> {
    const [report] = await db
      .update(reports)
      .set({
        ...updateData,
        updatedAt: sql`now()`,
      })
      .where(eq(reports.id, id))
      .returning();
    return report || undefined;
  }

  async deleteReport(id: string): Promise<boolean> {
    const result = await db.delete(reports).where(eq(reports.id, id));
    return (result.rowCount || 0) > 0;
  }

  async searchReports(query: string): Promise<Report[]> {
    return await db
      .select()
      .from(reports)
      .where(
        or(
          ilike(reports.partNumber, `%${query}%`),
          ilike(reports.serialNumber, `%${query}%`),
          ilike(reports.aircraftType, `%${query}%`),
          ilike(reports.component, `%${query}%`),
          ilike(reports.findings, `%${query}%`),
          ilike(reports.reportNumber, `%${query}%`)
        )
      )
      .orderBy(desc(reports.createdAt));
  }

  async getReportStats(): Promise<{
    totalReports: number;
    pendingReports: number;
    beyondRepair: number;
    repairable: number;
  }> {
    const [stats] = await db
      .select({
        totalReports: sql<number>`count(*)`,
        pendingReports: sql<number>`count(*) filter (where status = 'under_review')`,
        beyondRepair: sql<number>`count(*) filter (where exit_reason = 'beyond_repair')`,
        repairable: sql<number>`count(*) filter (where exit_reason = 'repairable')`,
      })
      .from(reports);
    
    return {
      totalReports: stats.totalReports || 0,
      pendingReports: stats.pendingReports || 0,
      beyondRepair: stats.beyondRepair || 0,
      repairable: stats.repairable || 0,
    };
  }

  // PDF Imports
  async createPdfImport(insertPdfImport: InsertPdfImport): Promise<PdfImport> {
    const [pdfImport] = await db
      .insert(pdfImports)
      .values(insertPdfImport)
      .returning();
    return pdfImport;
  }

  async getPdfImportsByUser(userId: string): Promise<PdfImport[]> {
    return await db
      .select()
      .from(pdfImports)
      .where(eq(pdfImports.uploadedBy, userId))
      .orderBy(desc(pdfImports.createdAt));
  }
}

export const storage = new DatabaseStorage();
