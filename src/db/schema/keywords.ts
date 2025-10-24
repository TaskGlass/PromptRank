import {
  timestamp,
  pgTable,
  text,
  integer,
  boolean,
  jsonb,
  pgEnum,
} from "drizzle-orm/pg-core";
import { organizations } from "./organization";

// Enum for keyword research sources
export const keywordSourceEnum = pgEnum("keyword_source", [
  "chatgpt",
  "claude", 
  "gemini",
  "perplexity",
  "google_ads",
  "bing",
  "google_trends"
]);

// Enum for keyword research types
export const keywordTypeEnum = pgEnum("keyword_type", [
  "ai_tool",
  "search_engine", 
  "trends"
]);

// Keywords table - stores keyword research data
export const keywords = pgTable("keywords", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  
  organizationId: text("organizationId")
    .notNull()
    .references(() => organizations.id),
  
  keyword: text("keyword").notNull(),
  source: keywordSourceEnum("source").notNull(),
  type: keywordTypeEnum("type").notNull(),
  
  // Research data
  searchVolume: integer("searchVolume"),
  competition: text("competition"), // "low", "medium", "high"
  cpc: integer("cpc"), // Cost per click in cents
  
  // AI-specific data
  aiMentions: integer("aiMentions"), // How many times mentioned in AI responses
  aiRelevance: text("aiRelevance"), // "high", "medium", "low"
  
  // Trends data
  trendScore: integer("trendScore"), // 0-100
  trendDirection: text("trendDirection"), // "up", "down", "stable"
  
  // Raw data from APIs
  rawData: jsonb("rawData"),
  
  // Metadata
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow(),
  updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow(),
});

// Brand tracking table - monitors brand mentions in AI responses
export const brandTracking = pgTable("brand_tracking", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  
  organizationId: text("organizationId")
    .notNull()
    .references(() => organizations.id),
  
  brandName: text("brandName").notNull(),
  websiteUrl: text("websiteUrl"),
  
  // Tracking data
  totalMentions: integer("totalMentions").default(0),
  positiveMentions: integer("positiveMentions").default(0),
  negativeMentions: integer("negativeMentions").default(0),
  neutralMentions: integer("neutralMentions").default(0),
  
  // Visibility metrics
  visibilityScore: integer("visibilityScore").default(0), // 0-100
  lastChecked: timestamp("lastChecked", { mode: "date" }),
  
  // Settings
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow(),
  updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow(),
});

// AI model responses table - stores actual AI responses for analysis
export const aiResponses = pgTable("ai_responses", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  
  organizationId: text("organizationId")
    .notNull()
    .references(() => organizations.id),
  
  brandTrackingId: text("brandTrackingId")
    .references(() => brandTracking.id),
  
  // AI model info
  model: text("model").notNull(), // "chatgpt", "claude", "gemini", "perplexity"
  modelVersion: text("modelVersion"),
  
  // Query data
  query: text("query").notNull(),
  prompt: text("prompt").notNull(),
  
  // Response data
  response: text("response").notNull(),
  responseLength: integer("responseLength"),
  
  // Brand mention analysis
  brandMentioned: boolean("brandMentioned").default(false),
  mentionCount: integer("mentionCount").default(0),
  sentiment: text("sentiment"), // "positive", "negative", "neutral"
  
  // Metadata
  responseTime: integer("responseTime"), // milliseconds
  tokensUsed: integer("tokensUsed"),
  
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow(),
});

// Brand tracking prompts - 150 diverse prompts for brand monitoring
export const brandTrackingPrompts = pgTable("brand_tracking_prompts", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  
  organizationId: text("organizationId")
    .notNull()
    .references(() => organizations.id),
  
  brandTrackingId: text("brandTrackingId")
    .notNull()
    .references(() => brandTracking.id),
  
  // Prompt data
  prompt: text("prompt").notNull(),
  category: text("category").notNull(), // "niche", "broad", "competitive", "industry", "trend"
  priority: integer("priority").default(1), // 1-5, higher is more important
  
  // Tracking data
  lastRun: timestamp("lastRun", { mode: "date" }),
  mentionCount: integer("mentionCount").default(0),
  sentiment: text("sentiment"), // "positive", "negative", "neutral"
  
  // Status
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow(),
  updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow(),
});

// Saved keywords for users
export const savedKeywords = pgTable("saved_keywords", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  
  organizationId: text("organizationId")
    .notNull()
    .references(() => organizations.id),
  
  keyword: text("keyword").notNull(),
  category: text("category"), // "research", "content", "tracking"
  priority: integer("priority").default(1), // 1-5
  notes: text("notes"),
  
  // Metadata
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow(),
  updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow(),
});

// Content creation templates
export const contentTemplates = pgTable("content_templates", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  
  organizationId: text("organizationId")
    .notNull()
    .references(() => organizations.id),
  
  name: text("name").notNull(),
  description: text("description"),
  template: text("template").notNull(), // Content template
  category: text("category").notNull(), // "blog", "social", "email", "landing"
  
  // Settings
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow(),
  updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow(),
});

// Content pieces created by users
export const contentPieces = pgTable("content_pieces", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  
  organizationId: text("organizationId")
    .notNull()
    .references(() => organizations.id),
  
  title: text("title").notNull(),
  content: text("content").notNull(),
  type: text("type").notNull(), // "blog", "social", "email", "landing"
  
  // Content data
  keywords: jsonb("keywords"), // Array of keywords used
  brandTrackingId: text("brandTrackingId")
    .references(() => brandTracking.id),
  
  // Performance tracking
  views: integer("views").default(0),
  engagement: integer("engagement").default(0),
  mentions: integer("mentions").default(0),
  
  // Status
  status: text("status").default("draft"), // "draft", "published", "archived"
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow(),
  updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow(),
});

// Keyword research campaigns
export const keywordCampaigns = pgTable("keyword_campaigns", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  
  organizationId: text("organizationId")
    .notNull()
    .references(() => organizations.id),
  
  name: text("name").notNull(),
  description: text("description"),
  
  // Campaign settings
  targetKeywords: jsonb("targetKeywords"), // Array of keywords
  sources: jsonb("sources"), // Array of sources to check
  frequency: text("frequency"), // "daily", "weekly", "monthly"
  
  // Status
  isActive: boolean("isActive").default(true),
  lastRun: timestamp("lastRun", { mode: "date" }),
  nextRun: timestamp("nextRun", { mode: "date" }),
  
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow(),
  updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow(),
});

export type Keyword = typeof keywords.$inferSelect;
export type BrandTracking = typeof brandTracking.$inferSelect;
export type AIResponse = typeof aiResponses.$inferSelect;
export type KeywordCampaign = typeof keywordCampaigns.$inferSelect;
export type BrandTrackingPrompt = typeof brandTrackingPrompts.$inferSelect;
export type SavedKeyword = typeof savedKeywords.$inferSelect;
export type ContentTemplate = typeof contentTemplates.$inferSelect;
export type ContentPiece = typeof contentPieces.$inferSelect;
