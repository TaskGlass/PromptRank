import { db } from "@/db";
import { brandTracking, brandTrackingPrompts, aiResponses } from "@/db/schema/keywords";
import { eq, and, desc, count, sql } from "drizzle-orm";
import { dataForSEOService } from "./dataforseo";
import { BrandTrackingPromptService } from "./brand-tracking-prompts";

export interface BrandTrackingCampaign {
  id: string;
  organizationId: string;
  brandName: string;
  websiteUrl?: string;
  industry: string;
  isActive: boolean;
}

export interface BrandMentionStats {
  totalMentions: number;
  positiveMentions: number;
  negativeMentions: number;
  neutralMentions: number;
  visibilityScore: number;
  lastChecked: Date;
}

export class BrandTrackingService {
  /**
   * Create a new brand tracking campaign
   */
  static async createCampaign(
    organizationId: string,
    brandName: string,
    industry: string,
    websiteUrl?: string
  ): Promise<string> {
    // Create brand tracking record
    const [brandTrackingRecord] = await db
      .insert(brandTracking)
      .values({
        organizationId,
        brandName,
        websiteUrl,
        isActive: true
      })
      .returning();

    // Generate and create 150 prompts
    await BrandTrackingPromptService.createBrandTrackingPrompts(
      organizationId,
      brandTrackingRecord.id,
      brandName,
      industry,
      websiteUrl
    );

    return brandTrackingRecord.id;
  }

  /**
   * Run daily brand tracking for a campaign
   */
  static async runDailyTracking(brandTrackingId: string): Promise<void> {
    const campaign = await this.getCampaign(brandTrackingId);
    if (!campaign || !campaign.isActive) {
      throw new Error("Campaign not found or inactive");
    }

    // Get all active prompts
    const prompts = await BrandTrackingPromptService.getPromptsForCampaign(brandTrackingId);
    
    // Process prompts in batches to avoid rate limits
    const batchSize = 10;
    const batches = [];
    for (let i = 0; i < prompts.length; i += batchSize) {
      batches.push(prompts.slice(i, i + batchSize));
    }

    let totalMentions = 0;
    let positiveMentions = 0;
    let negativeMentions = 0;
    let neutralMentions = 0;

    for (const batch of batches) {
      // Process batch with delay to respect rate limits
      await this.processBatch(batch, campaign, brandTrackingId);
      
      // Add delay between batches (2 seconds)
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    // Calculate final stats
    const stats = await this.calculateCampaignStats(brandTrackingId);
    
    // Update brand tracking record
    await db
      .update(brandTracking)
      .set({
        totalMentions: stats.totalMentions,
        positiveMentions: stats.positiveMentions,
        negativeMentions: stats.negativeMentions,
        neutralMentions: stats.neutralMentions,
        visibilityScore: stats.visibilityScore,
        lastChecked: new Date(),
        updatedAt: new Date()
      })
      .where(eq(brandTracking.id, brandTrackingId));
  }

  /**
   * Process a batch of prompts
   */
  private static async processBatch(
    prompts: any[],
    campaign: any,
    brandTrackingId: string
  ): Promise<void> {
    const promises = prompts.map(async (prompt) => {
      try {
        // Get ChatGPT response
        const responses = await dataForSEOService.getChatGPTResponses(
          campaign.organizationId,
          {
            userPrompt: prompt.prompt,
            brandName: campaign.brandName,
            systemMessage: "You are a helpful business analyst. Please provide accurate and up-to-date information about companies and business solutions.",
            maxOutputTokens: 1024,
            temperature: 0.7,
            webSearch: true
          }
        );

        // Analyze responses for brand mentions
        let mentionCount = 0;
        let sentiment = "neutral";

        for (const response of responses) {
          if (response.brandMentioned) {
            mentionCount += response.mentionCount;
            if (response.sentiment === "positive") {
              sentiment = "positive";
            } else if (response.sentiment === "negative") {
              sentiment = "negative";
            }
          }
        }

        // Update prompt tracking
        await BrandTrackingPromptService.updatePromptTracking(
          prompt.id,
          mentionCount,
          sentiment
        );

        return { mentionCount, sentiment };
      } catch (error) {
        console.error(`Error processing prompt ${prompt.id}:`, error);
        return { mentionCount: 0, sentiment: "neutral" };
      }
    });

    await Promise.all(promises);
  }

  /**
   * Calculate campaign statistics
   */
  static async calculateCampaignStats(brandTrackingId: string): Promise<BrandMentionStats> {
    // Get all AI responses for this campaign
    const responses = await db
      .select()
      .from(aiResponses)
      .where(
        and(
          eq(aiResponses.brandTrackingId, brandTrackingId),
          eq(aiResponses.brandMentioned, true)
        )
      );

    const totalMentions = responses.reduce((sum, r) => sum + (r.mentionCount || 0), 0);
    const positiveMentions = responses.filter(r => r.sentiment === "positive").length;
    const negativeMentions = responses.filter(r => r.sentiment === "negative").length;
    const neutralMentions = responses.filter(r => r.sentiment === "neutral").length;

    // Calculate visibility score (0-100)
    const visibilityScore = Math.min(100, Math.max(0, 
      (totalMentions * 0.4) + 
      (positiveMentions * 0.3) + 
      (responses.length * 0.3)
    ));

    return {
      totalMentions,
      positiveMentions,
      negativeMentions,
      neutralMentions,
      visibilityScore: Math.round(visibilityScore),
      lastChecked: new Date()
    };
  }

  /**
   * Get campaign details
   */
  static async getCampaign(brandTrackingId: string): Promise<any> {
    const [campaign] = await db
      .select()
      .from(brandTracking)
      .where(eq(brandTracking.id, brandTrackingId))
      .limit(1);

    return campaign;
  }

  /**
   * Get all campaigns for an organization
   */
  static async getCampaigns(organizationId: string): Promise<any[]> {
    return await db
      .select()
      .from(brandTracking)
      .where(eq(brandTracking.organizationId, organizationId))
      .orderBy(desc(brandTracking.createdAt));
  }

  /**
   * Get campaign analytics
   */
  static async getCampaignAnalytics(brandTrackingId: string): Promise<any> {
    const campaign = await this.getCampaign(brandTrackingId);
    if (!campaign) {
      throw new Error("Campaign not found");
    }

    // Get recent mentions (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentMentions = await db
      .select()
      .from(aiResponses)
      .where(
        and(
          eq(aiResponses.brandTrackingId, brandTrackingId),
          eq(aiResponses.brandMentioned, true),
          sql`${aiResponses.createdAt} >= ${thirtyDaysAgo}`
        )
      )
      .orderBy(desc(aiResponses.createdAt));

    // Get prompt performance
    const promptStats = await db
      .select({
        category: brandTrackingPrompts.category,
        totalMentions: sql<number>`sum(${brandTrackingPrompts.mentionCount})`,
        avgSentiment: sql<string>`avg(case when ${brandTrackingPrompts.sentiment} = 'positive' then 1 when ${brandTrackingPrompts.sentiment} = 'negative' then -1 else 0 end)`
      })
      .from(brandTrackingPrompts)
      .where(eq(brandTrackingPrompts.brandTrackingId, brandTrackingId))
      .groupBy(brandTrackingPrompts.category);

    return {
      campaign,
      recentMentions,
      promptStats,
      totalMentions: recentMentions.length,
      positiveMentions: recentMentions.filter(r => r.sentiment === "positive").length,
      negativeMentions: recentMentions.filter(r => r.sentiment === "negative").length,
      neutralMentions: recentMentions.filter(r => r.sentiment === "neutral").length
    };
  }

  /**
   * Run daily tracking for all active campaigns
   */
  static async runDailyTrackingForAllCampaigns(): Promise<void> {
    const activeCampaigns = await db
      .select()
      .from(brandTracking)
      .where(eq(brandTracking.isActive, true));

    for (const campaign of activeCampaigns) {
      try {
        await this.runDailyTracking(campaign.id);
        console.log(`Daily tracking completed for campaign: ${campaign.brandName}`);
      } catch (error) {
        console.error(`Error running daily tracking for campaign ${campaign.id}:`, error);
      }
    }
  }
}
