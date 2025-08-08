import { type User, type UpsertUser, type VideoGeneration, type InsertVideoGeneration, type ApiCostLog, type InsertApiCostLog, users, videoGenerations, apiCostLogs } from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations (for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Video generation operations
  getVideoGeneration(id: string): Promise<VideoGeneration | undefined>;
  createVideoGeneration(generation: InsertVideoGeneration): Promise<VideoGeneration>;
  updateVideoGeneration(id: string, updates: Partial<VideoGeneration>): Promise<VideoGeneration | undefined>;
  getRecentVideoGenerations(limit?: number): Promise<VideoGeneration[]>;
  getUserVideoGenerations(userId: string, limit?: number): Promise<VideoGeneration[]>;
  
  logApiCost(costLog: InsertApiCostLog): Promise<ApiCostLog>;
  getApiCostLogs(videoGenerationId?: string): Promise<ApiCostLog[]>;
  getTotalCosts(): Promise<{ totalEstimated: number; totalActual: number }>;
  
  // Admin moderation methods
  getFlaggedContent(limit?: number): Promise<VideoGeneration[]>;
  getModerationStats(): Promise<{
    totalFlagged: number;
    totalBlocked: number;
    totalApproved: number;
    pendingReview: number;
    severityBreakdown: Record<string, number>;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private videoGenerations: Map<string, VideoGeneration>;

  constructor() {
    this.users = new Map();
    this.videoGenerations = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const now = new Date();
    const user: User = {
      id: userData.id || randomUUID(),
      email: userData.email || null,
      firstName: userData.firstName || null,
      lastName: userData.lastName || null,
      profileImageUrl: userData.profileImageUrl || null,
      subscriptionTier: userData.subscriptionTier || "free",
      videosCreated: userData.videosCreated || 0,
      subscriptionStartDate: userData.subscriptionStartDate || null,
      subscriptionEndDate: userData.subscriptionEndDate || null,
      createdAt: userData.createdAt || now,
      updatedAt: now,
    };
    this.users.set(user.id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const existing = this.users.get(id);
    if (!existing) return undefined;
    
    const updated: User = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.users.set(id, updated);
    return updated;
  }

  async getVideoGeneration(id: string): Promise<VideoGeneration | undefined> {
    return this.videoGenerations.get(id);
  }

  async createVideoGeneration(insertGeneration: InsertVideoGeneration): Promise<VideoGeneration> {
    const id = randomUUID();
    const now = new Date();
    const generation: VideoGeneration = {
      id,
      userId: insertGeneration.userId,
      prompt: insertGeneration.prompt,
      originalPrompt: null,
      duration: insertGeneration.duration || 5,
      style: insertGeneration.style || "realistic",
      videoUrl: null,
      status: "pending",
      veoTaskId: null,
      errorMessage: null,
      // Content moderation fields
      moderationStatus: "pending",
      moderationReasons: null,
      moderationSeverity: null,
      contentFlagged: 0,
      moderatedAt: null,
      reviewedBy: null,
      reviewedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    this.videoGenerations.set(id, generation);
    return generation;
  }

  async updateVideoGeneration(id: string, updates: Partial<VideoGeneration>): Promise<VideoGeneration | undefined> {
    const existing = this.videoGenerations.get(id);
    if (!existing) return undefined;
    
    const updated: VideoGeneration = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.videoGenerations.set(id, updated);
    return updated;
  }

  async getRecentVideoGenerations(limit: number = 10): Promise<VideoGeneration[]> {
    return Array.from(this.videoGenerations.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async getUserVideoGenerations(userId: string, limit: number = 10): Promise<VideoGeneration[]> {
    return Array.from(this.videoGenerations.values())
      .filter(gen => gen.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async logApiCost(costLog: InsertApiCostLog): Promise<ApiCostLog> {
    // Not implemented in MemStorage
    throw new Error("logApiCost not implemented in MemStorage");
  }

  async getApiCostLogs(videoGenerationId?: string): Promise<ApiCostLog[]> {
    // Not implemented in MemStorage
    return [];
  }

  async getTotalCosts(): Promise<{ totalEstimated: number; totalActual: number }> {
    // Not implemented in MemStorage
    return { totalEstimated: 0, totalActual: 0 };
  }

  async getFlaggedContent(limit: number = 50): Promise<VideoGeneration[]> {
    return Array.from(this.videoGenerations.values())
      .filter(gen => gen.contentFlagged === 1)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async getModerationStats(): Promise<{
    totalFlagged: number;
    totalBlocked: number;
    totalApproved: number;
    pendingReview: number;
    severityBreakdown: Record<string, number>;
  }> {
    const generations = Array.from(this.videoGenerations.values());
    
    const totalFlagged = generations.filter(g => g.contentFlagged === 1).length;
    const totalBlocked = generations.filter(g => g.moderationStatus === 'blocked').length;
    const totalApproved = generations.filter(g => g.moderationStatus === 'approved').length;
    const pendingReview = generations.filter(g => g.moderationStatus === 'flagged').length;
    
    const severityBreakdown: Record<string, number> = {};
    generations.forEach(g => {
      if (g.moderationSeverity) {
        severityBreakdown[g.moderationSeverity] = (severityBreakdown[g.moderationSeverity] || 0) + 1;
      }
    });
    
    return {
      totalFlagged,
      totalBlocked,
      totalApproved,
      pendingReview,
      severityBreakdown,
    };
  }
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [updated] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updated || undefined;
  }

  async getVideoGeneration(id: string): Promise<VideoGeneration | undefined> {
    const [generation] = await db.select().from(videoGenerations).where(eq(videoGenerations.id, id));
    return generation || undefined;
  }

  async createVideoGeneration(insertGeneration: InsertVideoGeneration): Promise<VideoGeneration> {
    const [generation] = await db
      .insert(videoGenerations)
      .values(insertGeneration)
      .returning();
    return generation;
  }

  async updateVideoGeneration(id: string, updates: Partial<VideoGeneration>): Promise<VideoGeneration | undefined> {
    const [updated] = await db
      .update(videoGenerations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(videoGenerations.id, id))
      .returning();
    return updated || undefined;
  }

  async getRecentVideoGenerations(limit: number = 10): Promise<VideoGeneration[]> {
    return await db
      .select()
      .from(videoGenerations)
      .orderBy(desc(videoGenerations.createdAt))
      .limit(limit);
  }

  async getUserVideoGenerations(userId: string, limit: number = 10): Promise<VideoGeneration[]> {
    return await db
      .select()
      .from(videoGenerations)
      .where(eq(videoGenerations.userId, userId))
      .orderBy(desc(videoGenerations.createdAt))
      .limit(limit);
  }

  async logApiCost(costLog: InsertApiCostLog): Promise<ApiCostLog> {
    const [log] = await db
      .insert(apiCostLogs)
      .values(costLog)
      .returning();
    return log;
  }

  async getApiCostLogs(videoGenerationId?: string): Promise<ApiCostLog[]> {
    const query = db.select().from(apiCostLogs);
    if (videoGenerationId) {
      return await query.where(eq(apiCostLogs.videoGenerationId, videoGenerationId)).orderBy(desc(apiCostLogs.createdAt));
    }
    return await query.orderBy(desc(apiCostLogs.createdAt));
  }

  async getTotalCosts(): Promise<{ totalEstimated: number; totalActual: number }> {
    const result = await db
      .select({
        totalEstimated: sql`COALESCE(SUM(CAST(estimated_cost_usd AS DECIMAL)), 0)`,
        totalActual: sql`COALESCE(SUM(CAST(actual_cost_usd AS DECIMAL)), 0)`
      })
      .from(apiCostLogs);
    
    return {
      totalEstimated: parseFloat(result[0]?.totalEstimated as string || '0'),
      totalActual: parseFloat(result[0]?.totalActual as string || '0')
    };
  }

  async getFlaggedContent(limit: number = 50): Promise<VideoGeneration[]> {
    return await db
      .select()
      .from(videoGenerations)
      .where(eq(videoGenerations.contentFlagged, 1))
      .orderBy(desc(videoGenerations.createdAt))
      .limit(limit);
  }

  async getModerationStats(): Promise<{
    totalFlagged: number;
    totalBlocked: number;
    totalApproved: number;
    pendingReview: number;
    severityBreakdown: Record<string, number>;
  }> {
    const [stats] = await db
      .select({
        totalFlagged: sql`COUNT(CASE WHEN content_flagged = 1 THEN 1 END)`,
        totalBlocked: sql`COUNT(CASE WHEN moderation_status = 'blocked' THEN 1 END)`,
        totalApproved: sql`COUNT(CASE WHEN moderation_status = 'approved' THEN 1 END)`,
        pendingReview: sql`COUNT(CASE WHEN moderation_status = 'flagged' THEN 1 END)`,
      })
      .from(videoGenerations);
    
    const severityResults = await db
      .select({
        severity: videoGenerations.moderationSeverity,
        count: sql`COUNT(*)`
      })
      .from(videoGenerations)
      .where(sql`moderation_severity IS NOT NULL`)
      .groupBy(videoGenerations.moderationSeverity);
    
    const severityBreakdown: Record<string, number> = {};
    severityResults.forEach(row => {
      if (row.severity) {
        severityBreakdown[row.severity] = parseInt(row.count as string);
      }
    });
    
    return {
      totalFlagged: parseInt(stats?.totalFlagged as string || '0'),
      totalBlocked: parseInt(stats?.totalBlocked as string || '0'),
      totalApproved: parseInt(stats?.totalApproved as string || '0'),
      pendingReview: parseInt(stats?.pendingReview as string || '0'),
      severityBreakdown,
    };
  }
}

export const storage = new DatabaseStorage();
