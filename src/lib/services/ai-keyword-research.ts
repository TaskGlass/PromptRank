import { db } from "@/db";
import { keywords } from "@/db/schema/keywords";
import { eq, desc } from "drizzle-orm";
import { dataForSEOService } from "./dataforseo";

export interface AIKeywordResult {
  keyword: string;
  source: "chatgpt" | "claude" | "gemini" | "perplexity";
  mentions: number;
  relevance: "high" | "medium" | "low";
  rawResponse: string;
}

export class AIKeywordResearchService {
  /**
   * Research keywords across AI tools using DataForSEO
   */
  async researchKeywords(
    organizationId: string,
    keywords: string[],
    sources: ("chatgpt" | "claude" | "gemini" | "perplexity")[] = ["chatgpt", "claude", "gemini", "perplexity"]
  ): Promise<AIKeywordResult[]> {
    const results: AIKeywordResult[] = [];

    try {
      // Get keyword volume data from DataForSEO
      const volumeData = await dataForSEOService.getLLMKeywordVolume(organizationId, {
        keywords,
        location_code: 2840, // US
        language_code: "en"
      });

      // Get actual LLM responses for each keyword
      for (const keyword of keywords) {
        for (const source of sources) {
          try {
            const llmResponses = await dataForSEOService.getLLMResponses(organizationId, {
              query: keyword,
              model: source,
              maxResults: 5
            });

            // Analyze responses for mentions and relevance
            const totalMentions = llmResponses.reduce((sum, response) => sum + (response.mentionCount || 0), 0);
            const relevance = this.calculateRelevance(totalMentions, llmResponses.length);

            results.push({
              keyword,
              source,
              mentions: totalMentions,
              relevance,
              rawResponse: llmResponses.map(r => r.response).join('\n\n'),
            });
          } catch (error) {
            console.error(`Error researching keyword ${keyword} on ${source}:`, error);
          }
        }
      }
    } catch (error) {
      console.error("Error in keyword research:", error);
    }

    return results;
  }

  /**
   * Calculate relevance based on mentions and response count
   */
  private calculateRelevance(mentions: number, responseCount: number): "high" | "medium" | "low" {
    const mentionRate = mentions / responseCount;
    if (mentionRate >= 0.7) return "high";
    if (mentionRate >= 0.3) return "medium";
    return "low";
  }

  /**
   * Store keyword research results in database
   */
  private async storeKeywordResult(
    organizationId: string,
    data: {
      keyword: string;
      source: "chatgpt" | "claude" | "gemini" | "perplexity";
      type: "ai_tool";
      aiMentions: number;
      aiRelevance: "high" | "medium" | "low";
      rawData: any;
    }
  ) {
    await db.insert(keywords).values({
      organizationId,
      ...data,
    });
  }

  /**
   * Get keyword research history for an organization
   */
  async getKeywordHistory(organizationId: string, limit: number = 50) {
    return await db
      .select()
      .from(keywords)
      .where(eq(keywords.organizationId, organizationId))
      .orderBy(desc(keywords.createdAt))
      .limit(limit);
  }
}

// Export singleton instance
export const aiKeywordResearchService = new AIKeywordResearchService();
