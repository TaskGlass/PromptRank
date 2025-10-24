import { db } from "@/db";
import { brandTracking, aiResponses } from "@/db/schema/keywords";
import { eq, desc, and } from "drizzle-orm";
import { dataForSEOService } from "./dataforseo";

export interface BrandMentionResult {
  brandName: string;
  model: "chatgpt" | "claude" | "gemini" | "perplexity";
  mentioned: boolean;
  mentionCount: number;
  sentiment: "positive" | "negative" | "neutral";
  response: string;
  query: string;
}

export class BrandVisibilityTrackingService {
  /**
   * Track brand mentions across AI models using DataForSEO
   */
  async trackBrandMentions(
    organizationId: string,
    brandTrackingId: string,
    queries: string[],
    models: ("chatgpt" | "claude" | "gemini" | "perplexity")[] = ["chatgpt", "claude", "gemini", "perplexity"]
  ): Promise<BrandMentionResult[]> {
    const results: BrandMentionResult[] = [];

    try {
      // Get brand info
      const brand = await db
        .select()
        .from(brandTracking)
        .where(eq(brandTracking.id, brandTrackingId))
        .limit(1);

      if (!brand.length) {
        throw new Error("Brand tracking not found");
      }

      const brandName = brand[0].brandName;

      // Use DataForSEO to track brand mentions
      const brandMentions = await dataForSEOService.trackBrandMentions(
        organizationId,
        brandTrackingId,
        brandName,
        queries
      );

      // Process results
      for (const mention of brandMentions) {
        results.push({
          brandName,
          model: mention.model,
          mentioned: mention.brandMentioned,
          mentionCount: mention.mentionCount,
          sentiment: mention.sentiment,
          response: mention.response,
          query: mention.query,
        });
      }

      // Update brand tracking metrics
      await this.updateBrandMetrics(organizationId, brandTrackingId);
    } catch (error) {
      console.error("Error tracking brand mentions:", error);
    }

    return results;
  }

  /**
   * Query AI model for brand mentions
   */
  private async queryAIModelForBrand(
    model: "chatgpt" | "claude" | "gemini" | "perplexity",
    query: string,
    brandTrackingId: string
  ): Promise<{
    brandName: string;
    mentioned: boolean;
    mentionCount: number;
    sentiment: "positive" | "negative" | "neutral";
    response: string;
  }> {
    // Get brand info
    const brand = await db
      .select()
      .from(brandTracking)
      .where(eq(brandTracking.id, brandTrackingId))
      .limit(1);

    if (!brand.length) {
      throw new Error("Brand tracking not found");
    }

    const brandName = brand[0].brandName;

    // This would integrate with actual AI APIs
    // For now, returning mock data
    const mockResponse = {
      brandName,
      mentioned: Math.random() > 0.5, // 50% chance of mention
      mentionCount: Math.floor(Math.random() * 3) + 1,
      sentiment: ["positive", "negative", "neutral"][Math.floor(Math.random() * 3)] as "positive" | "negative" | "neutral",
      response: `Response from ${model} about "${query}": This is a mock response that may or may not mention ${brandName}...`,
    };

    return mockResponse;
  }

  /**
   * Store AI response in database
   */
  private async storeAIResponse(
    organizationId: string,
    data: {
      brandTrackingId: string;
      model: "chatgpt" | "claude" | "gemini" | "perplexity";
      query: string;
      prompt: string;
      response: string;
      responseLength: number;
      brandMentioned: boolean;
      mentionCount: number;
      sentiment: "positive" | "negative" | "neutral";
    }
  ) {
    await db.insert(aiResponses).values({
      organizationId,
      ...data,
    });
  }

  /**
   * Update brand tracking metrics
   */
  private async updateBrandMetrics(organizationId: string, brandTrackingId: string) {
    // Get all AI responses for this brand
    const responses = await db
      .select()
      .from(aiResponses)
      .where(
        and(
          eq(aiResponses.organizationId, organizationId),
          eq(aiResponses.brandTrackingId, brandTrackingId)
        )
      );

    // Calculate metrics
    const totalMentions = responses.filter(r => r.brandMentioned).length;
    const positiveMentions = responses.filter(r => r.sentiment === "positive").length;
    const negativeMentions = responses.filter(r => r.sentiment === "negative").length;
    const neutralMentions = responses.filter(r => r.sentiment === "neutral").length;
    
    // Calculate visibility score (0-100)
    const visibilityScore = Math.min(100, Math.floor((totalMentions / responses.length) * 100));

    // Update brand tracking
    await db
      .update(brandTracking)
      .set({
        totalMentions,
        positiveMentions,
        negativeMentions,
        neutralMentions,
        visibilityScore,
        lastChecked: new Date(),
      })
      .where(eq(brandTracking.id, brandTrackingId));
  }

  /**
   * Get brand visibility report
   */
  async getBrandVisibilityReport(organizationId: string, brandTrackingId: string) {
    const brand = await db
      .select()
      .from(brandTracking)
      .where(
        and(
          eq(brandTracking.organizationId, organizationId),
          eq(brandTracking.id, brandTrackingId)
        )
      )
      .limit(1);

    if (!brand.length) {
      throw new Error("Brand tracking not found");
    }

    const responses = await db
      .select()
      .from(aiResponses)
      .where(
        and(
          eq(aiResponses.organizationId, organizationId),
          eq(aiResponses.brandTrackingId, brandTrackingId)
        )
      )
      .orderBy(desc(aiResponses.createdAt));

    return {
      brand: brand[0],
      responses,
      summary: {
        totalResponses: responses.length,
        totalMentions: brand[0].totalMentions,
        visibilityScore: brand[0].visibilityScore,
        sentimentBreakdown: {
          positive: brand[0].positiveMentions,
          negative: brand[0].negativeMentions,
          neutral: brand[0].neutralMentions,
        },
      },
    };
  }

  /**
   * Get all brand tracking for an organization
   */
  async getBrandTracking(organizationId: string, limit: number = 50) {
    return await db
      .select()
      .from(brandTracking)
      .where(eq(brandTracking.organizationId, organizationId))
      .orderBy(desc(brandTracking.createdAt))
      .limit(limit);
  }
}

// Export singleton instance
export const brandVisibilityTrackingService = new BrandVisibilityTrackingService();
