import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const effects = pgTable("effects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  filename: text("filename").notNull(),
  type: text("type").notNull(), // 'particle', '3d', 'ui', 'transition'
  size: integer("size").notNull(),
  analysis: jsonb("analysis"), // AST analysis results
  createdAt: timestamp("created_at").defaultNow(),
});

export const renderJobs = pgTable("render_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  effectId: varchar("effect_id").references(() => effects.id),
  status: text("status").notNull().default("queued"), // 'queued', 'processing', 'completed', 'failed'
  progress: integer("progress").default(0),
  config: jsonb("config"), // render configuration
  outputPath: text("output_path"),
  error: text("error"),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const demoPacks = pgTable("demo_packs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  effectId: varchar("effect_id").references(() => effects.id),
  packPath: text("pack_path").notNull(),
  size: integer("size").notNull(),
  downloads: integer("downloads").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertEffectSchema = createInsertSchema(effects).omit({
  id: true,
  createdAt: true,
});

export const insertRenderJobSchema = createInsertSchema(renderJobs).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertDemoPackSchema = createInsertSchema(demoPacks).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertEffect = z.infer<typeof insertEffectSchema>;
export type Effect = typeof effects.$inferSelect;

export type InsertRenderJob = z.infer<typeof insertRenderJobSchema>;
export type RenderJob = typeof renderJobs.$inferSelect;

export type InsertDemoPack = z.infer<typeof insertDemoPackSchema>;
export type DemoPack = typeof demoPacks.$inferSelect;

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

// Watermark configuration schema
export const watermarkConfigSchema = z.object({
  text: z.string().default("STUDIO NAME"),
  style: z.enum(["minimal", "neon", "glass", "quantum", "corporate", "artistic"]).default("quantum"),
  position: z.enum(["top-left", "top-right", "bottom-left", "bottom-right", "center"]).default("bottom-right"),
  opacity: z.number().min(0).max(1).default(0.7),
  animation: z.enum(["none", "glow-pulse", "fade", "slide"]).default("glow-pulse"),
});

export type WatermarkConfig = z.infer<typeof watermarkConfigSchema>;
