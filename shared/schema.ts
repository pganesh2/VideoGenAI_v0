import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, index, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  subscriptionTier: text("subscription_tier").notNull().default("free"), // free, premium, pro
  videosCreated: integer("videos_created").notNull().default(0),
  subscriptionStartDate: timestamp("subscription_start_date"),
  subscriptionEndDate: timestamp("subscription_end_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const videoGenerations = pgTable("video_generations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  prompt: text("prompt").notNull(),
  originalPrompt: text("original_prompt"), // Store original if prompt was modified for safety
  duration: integer("duration").notNull().default(5),
  style: text("style").notNull().default("realistic"),
  videoUrl: text("video_url"),
  status: text("status").notNull().default("pending"), // pending, generating, completed, failed
  veoTaskId: text("veo_task_id"),
  errorMessage: text("error_message"),
  // Content moderation fields
  moderationStatus: text("moderation_status").notNull().default("pending"), // pending, approved, flagged, blocked
  moderationReasons: text("moderation_reasons"), // JSON array of reasons if flagged
  moderationSeverity: text("moderation_severity"), // low, medium, high, critical
  contentFlagged: integer("content_flagged").notNull().default(0), // 0 = false, 1 = true (using integer for SQLite compatibility)
  moderatedAt: timestamp("moderated_at"),
  reviewedBy: varchar("reviewed_by"), // Admin user ID who reviewed flagged content
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertVideoGenerationSchema = createInsertSchema(videoGenerations).pick({
  userId: true,
  prompt: true,
  duration: true,
  style: true,
});

export type InsertVideoGeneration = z.infer<typeof insertVideoGenerationSchema>;
export type VideoGeneration = typeof videoGenerations.$inferSelect;

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Subscription tier configuration - All users now get 3 videos for Replit Agent 3 campaign
export const subscriptionTiers = {
  free: {
    name: "Free",
    price: 0,
    videoLimit: 3,
    durationLimit: 30,
  },
  premium: {
    name: "Premium",
    price: 10,
    videoLimit: 3,
    durationLimit: 30,
  },
  pro: {
    name: "Pro",
    price: 20,
    videoLimit: 3,
    durationLimit: 30,
  },
} as const;

export type SubscriptionTier = keyof typeof subscriptionTiers;

export const apiCostLogs = pgTable("api_cost_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoGenerationId: varchar("video_generation_id").references(() => videoGenerations.id),
  apiProvider: text("api_provider").notNull(), // "google-veo3", "openai", etc.
  apiEndpoint: text("api_endpoint").notNull(), // specific API endpoint called
  requestTokens: integer("request_tokens"), // input tokens if applicable
  responseTokens: integer("response_tokens"), // output tokens if applicable
  estimatedCostUsd: decimal("estimated_cost_usd", { precision: 10, scale: 6 }).notNull(), // cost in USD
  actualCostUsd: decimal("actual_cost_usd", { precision: 10, scale: 6 }), // actual cost if available from billing API
  metadata: text("metadata"), // JSON string for additional details
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertApiCostLogSchema = createInsertSchema(apiCostLogs).pick({
  videoGenerationId: true,
  apiProvider: true,
  apiEndpoint: true,
  requestTokens: true,
  responseTokens: true,
  estimatedCostUsd: true,
  actualCostUsd: true,
  metadata: true,
});

export type InsertApiCostLog = z.infer<typeof insertApiCostLogSchema>;
export type ApiCostLog = typeof apiCostLogs.$inferSelect;
