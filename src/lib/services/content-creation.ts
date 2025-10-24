import { db } from "@/db";
import { 
  savedKeywords, 
  contentTemplates, 
  contentPieces, 
  keywords, 
  brandTracking,
  aiResponses 
} from "@/db/schema/keywords";
import { eq, and, desc, sql } from "drizzle-orm";
import { dataForSEOService } from "./dataforseo";

export interface ContentSuggestion {
  title: string;
  content: string;
  keywords: string[];
  type: "blog" | "social" | "email" | "landing";
  priority: number;
  reasoning: string;
}

export interface ContentTemplate {
  name: string;
  description: string;
  template: string;
  category: string;
}

export class ContentCreationService {
  /**
   * Save a keyword to user's profile
   */
  static async saveKeyword(
    organizationId: string,
    keyword: string,
    category: string = "research",
    priority: number = 1,
    notes?: string
  ): Promise<string> {
    const [savedKeyword] = await db
      .insert(savedKeywords)
      .values({
        organizationId,
        keyword,
        category,
        priority,
        notes
      })
      .returning();

    return savedKeyword.id;
  }

  /**
   * Get saved keywords for an organization
   */
  static async getSavedKeywords(organizationId: string): Promise<any[]> {
    return await db
      .select()
      .from(savedKeywords)
      .where(
        and(
          eq(savedKeywords.organizationId, organizationId),
          eq(savedKeywords.isActive, true)
        )
      )
      .orderBy(desc(savedKeywords.priority), desc(savedKeywords.createdAt));
  }

  /**
   * Generate content suggestions based on keyword research and brand tracking
   */
  static async generateContentSuggestions(
    organizationId: string,
    contentType: "blog" | "social" | "email" | "landing" = "blog"
  ): Promise<ContentSuggestion[]> {
    // Get top performing keywords
    const topKeywords = await db
      .select()
      .from(keywords)
      .where(
        and(
          eq(keywords.organizationId, organizationId),
          eq(keywords.isActive, true)
        )
      )
      .orderBy(desc(keywords.searchVolume))
      .limit(10);

    // Get brand tracking data
    const brandCampaigns = await db
      .select()
      .from(brandTracking)
      .where(
        and(
          eq(brandTracking.organizationId, organizationId),
          eq(brandTracking.isActive, true)
        )
      );

    // Get recent AI responses for context
    const recentResponses = await db
      .select()
      .from(aiResponses)
      .where(
        and(
          eq(aiResponses.organizationId, organizationId),
          eq(aiResponses.brandMentioned, true)
        )
      )
      .orderBy(desc(aiResponses.createdAt))
      .limit(20);

    const suggestions: ContentSuggestion[] = [];

    // Generate blog post suggestions
    if (contentType === "blog") {
      for (const keyword of topKeywords.slice(0, 5)) {
        suggestions.push({
          title: `The Complete Guide to ${keyword.keyword}`,
          content: this.generateBlogContent(keyword.keyword, recentResponses),
          keywords: [keyword.keyword],
          type: "blog",
          priority: keyword.searchVolume || 1,
          reasoning: `High search volume (${keyword.searchVolume}) and trending topic`
        });
      }
    }

    // Generate social media suggestions
    if (contentType === "social") {
      for (const campaign of brandCampaigns) {
        suggestions.push({
          title: `Why ${campaign.brandName} is the Best Choice`,
          content: this.generateSocialContent(campaign.brandName, recentResponses),
          keywords: [campaign.brandName],
          type: "social",
          priority: campaign.visibilityScore || 1,
          reasoning: `Based on brand tracking data showing ${campaign.totalMentions} mentions`
        });
      }
    }

    // Generate email suggestions
    if (contentType === "email") {
      for (const keyword of topKeywords.slice(0, 3)) {
        suggestions.push({
          title: `Weekly Update: ${keyword.keyword} Trends`,
          content: this.generateEmailContent(keyword.keyword, recentResponses),
          keywords: [keyword.keyword],
          type: "email",
          priority: keyword.searchVolume || 1,
          reasoning: `High engagement potential based on search volume`
        });
      }
    }

    // Generate landing page suggestions
    if (contentType === "landing") {
      for (const campaign of brandCampaigns) {
        suggestions.push({
          title: `${campaign.brandName} - The Solution You Need`,
          content: this.generateLandingContent(campaign.brandName, recentResponses),
          keywords: [campaign.brandName],
          type: "landing",
          priority: campaign.visibilityScore || 1,
          reasoning: `Optimized for brand visibility and conversions`
        });
      }
    }

    return suggestions.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Generate blog content based on keyword and AI responses
   */
  private static generateBlogContent(keyword: string, responses: any[]): string {
    const positiveResponses = responses.filter(r => r.sentiment === "positive");
    const insights = positiveResponses.map(r => r.response).join(" ").substring(0, 500);
    
    return `# ${keyword}: A Comprehensive Guide

## Introduction
${keyword} is becoming increasingly important in today's digital landscape. Based on recent AI analysis and industry insights, here's what you need to know.

## Key Insights
${insights}

## Best Practices
1. Focus on user experience
2. Implement data-driven strategies
3. Monitor performance metrics
4. Stay updated with trends

## Conclusion
${keyword} represents a significant opportunity for growth and innovation. By following these guidelines, you can maximize your success.

---
*This content was generated based on AI analysis and keyword research data.*`;
  }

  /**
   * Generate social media content
   */
  private static generateSocialContent(brandName: string, responses: any[]): string {
    const mentions = responses.filter(r => r.query.toLowerCase().includes(brandName.toLowerCase()));
    const positiveMentions = mentions.filter(r => r.sentiment === "positive");
    
    return `🚀 ${brandName} is making waves in the industry!

Key highlights:
✅ ${positiveMentions.length} positive mentions in recent AI analysis
✅ Growing visibility and recognition
✅ Strong performance metrics

What makes ${brandName} special? Our data shows consistent positive sentiment and increasing brand awareness.

#${brandName.replace(/\s+/g, '')} #Innovation #Growth`;
  }

  /**
   * Generate email content
   */
  private static generateEmailContent(keyword: string, responses: any[]): string {
    return `Subject: Weekly ${keyword} Update - Key Insights

Hi there,

This week's analysis of ${keyword} trends reveals some interesting developments:

Key Findings:
• Search volume is trending upward
• AI mentions are increasing
• Positive sentiment is strong

What this means for you:
- Opportunity for increased visibility
- Content creation potential
- Market positioning advantages

Best regards,
Your Content Team

---
*Data sourced from AI analysis and keyword research*`;
  }

  /**
   * Generate landing page content
   */
  private static generateLandingContent(brandName: string, responses: any[]): string {
    const positiveResponses = responses.filter(r => r.sentiment === "positive");
    const mentionCount = positiveResponses.length;
    
    return `# ${brandName} - Your Trusted Solution

## Why Choose ${brandName}?

${brandName} has been recognized by AI systems and industry experts for:

✅ **Proven Results**: ${mentionCount} positive mentions in recent analysis
✅ **Industry Recognition**: Consistently mentioned in AI responses
✅ **Trusted Solution**: High sentiment scores across platforms

## What Our Data Shows

Our brand tracking reveals:
- Strong AI visibility
- Positive sentiment trends
- Growing market recognition

## Get Started Today

Ready to experience the ${brandName} difference? Our data-driven approach ensures you get the best results.

[Get Started Now] [Learn More]

---
*Performance data based on AI analysis and brand tracking*`;
  }

  /**
   * Create a content piece
   */
  static async createContentPiece(
    organizationId: string,
    title: string,
    content: string,
    type: string,
    keywords: string[],
    brandTrackingId?: string
  ): Promise<string> {
    const [contentPiece] = await db
      .insert(contentPieces)
      .values({
        organizationId,
        title,
        content,
        type,
        keywords,
        brandTrackingId,
        status: "draft"
      })
      .returning();

    return contentPiece.id;
  }

  /**
   * Get content pieces for an organization
   */
  static async getContentPieces(organizationId: string): Promise<any[]> {
    return await db
      .select()
      .from(contentPieces)
      .where(
        and(
          eq(contentPieces.organizationId, organizationId),
          eq(contentPieces.isActive, true)
        )
      )
      .orderBy(desc(contentPieces.createdAt));
  }

  /**
   * Update content piece
   */
  static async updateContentPiece(
    contentId: string,
    updates: Partial<{
      title: string;
      content: string;
      status: string;
      keywords: string[];
    }>
  ): Promise<void> {
    await db
      .update(contentPieces)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(contentPieces.id, contentId));
  }

  /**
   * Get content analytics
   */
  static async getContentAnalytics(organizationId: string): Promise<any> {
    const contentPieces = await this.getContentPieces(organizationId);
    
    const totalPieces = contentPieces.length;
    const publishedPieces = contentPieces.filter(c => c.status === "published").length;
    const totalViews = contentPieces.reduce((sum, c) => sum + (c.views || 0), 0);
    const totalEngagement = contentPieces.reduce((sum, c) => sum + (c.engagement || 0), 0);
    const totalMentions = contentPieces.reduce((sum, c) => sum + (c.mentions || 0), 0);

    return {
      totalPieces,
      publishedPieces,
      draftPieces: totalPieces - publishedPieces,
      totalViews,
      totalEngagement,
      totalMentions,
      averageViews: totalPieces > 0 ? Math.round(totalViews / totalPieces) : 0,
      averageEngagement: totalPieces > 0 ? Math.round(totalEngagement / totalPieces) : 0
    };
  }

  /**
   * Generate content using AI
   */
  static async generateAIContent(
    organizationId: string,
    prompt: string,
    contentType: string = "blog"
  ): Promise<string> {
    try {
      const responses = await dataForSEOService.getChatGPTResponses(
        organizationId,
        {
          userPrompt: `Create ${contentType} content about: ${prompt}`,
          systemMessage: `You are a professional content writer. Create engaging, SEO-optimized ${contentType} content that is informative and valuable to readers.`,
          maxOutputTokens: 2048,
          temperature: 0.7,
          webSearch: true
        }
      );

      return responses[0]?.response || "Content generation failed";
    } catch (error) {
      console.error("Error generating AI content:", error);
      return "Content generation failed";
    }
  }
}
