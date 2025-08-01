import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const videoGenerations = pgTable("video_generations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  prompt: text("prompt").notNull(),
  duration: integer("duration").notNull().default(5),
  style: text("style").notNull().default("realistic"),
  videoUrl: text("video_url"),
  status: text("status").notNull().default("pending"), // pending, generating, completed, failed
  veoTaskId: text("veo_task_id"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertVideoGenerationSchema = createInsertSchema(videoGenerations).pick({
  prompt: true,
  duration: true,
  style: true,
});

export type InsertVideoGeneration = z.infer<typeof insertVideoGenerationSchema>;
export type VideoGeneration = typeof videoGenerations.$inferSelect;

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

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
