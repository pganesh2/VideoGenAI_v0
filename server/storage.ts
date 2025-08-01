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
      duration: insertGeneration.duration || 5,
      style: insertGeneration.style || "realistic",
      videoUrl: null,
      status: "pending",
      veoTaskId: null,
      errorMessage: null,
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
}

export const storage = new DatabaseStorage();
