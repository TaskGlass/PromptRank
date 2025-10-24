import { db } from "@/db";
import { keywords, brandTracking, aiResponses } from "@/db/schema/keywords";
import { eq, desc, and } from "drizzle-orm";

export interface DataForSEOConfig {
  username: string;
  password: string;
  baseUrl: string;
}

export interface KeywordVolumeRequest {
  keywords: string[];
  location_code?: number;
  language_code?: string;
}

export interface LLMResponseRequest {
  query: string;
  model: "chatgpt" | "claude" | "gemini" | "perplexity";
  maxResults?: number;
}

export interface SearchEngineKeywordRequest {
  keywords: string[];
  location_code?: number;
  language_code?: string;
  date_from?: string;
  date_to?: string;
}

export class DataForSEOService {
  private config: DataForSEOConfig;

  constructor(config: DataForSEOConfig) {
    this.config = config;
  }

  /**
   * Get AI keyword search volume data using DataForSEO
   */
  async getAIKeywordVolume(
    organizationId: string,
    request: KeywordVolumeRequest
  ): Promise<any[]> {
    try {
      const response = await this.makeRequest("/v3/ai_optimization/ai_keyword_data/keywords_search_volume/live", {
        language_name: "English",
        location_code: request.location_code || 2840, // US
        keywords: request.keywords
      });

      // Store results in database
      const results = [];
      const taskResult = response.tasks?.[0]?.result?.[0];
      
      if (taskResult?.items) {
        for (const item of taskResult.items) {
          const keywordData = {
            organizationId,
            keyword: item.keyword,
            source: "ai_tools" as const,
            type: "ai_tool" as const,
            searchVolume: item.ai_search_volume || 0,
            aiMentions: item.ai_search_volume || 0,
            aiRelevance: this.mapAIRelevance(item.ai_search_volume),
            trendScore: this.calculateTrendScore(item.ai_monthly_searches),
            trendDirection: this.calculateTrendDirection(item.ai_monthly_searches),
            rawData: item
          };

          await db.insert(keywords).values(keywordData);
          results.push(keywordData);
        }
      }

      return results;
    } catch (error) {
      console.error("Error fetching AI keyword volume:", error);
      throw error;
    }
  }

  /**
   * Get keyword volume data for LLMs using DataForSEO (legacy method)
   */
  async getLLMKeywordVolume(
    organizationId: string,
    request: KeywordVolumeRequest
  ): Promise<any[]> {
    // Use the new AI keyword volume method
    return this.getAIKeywordVolume(organizationId, request);
  }

  /**
   * Get ChatGPT LLM responses using DataForSEO
   */
  async getChatGPTResponses(
    organizationId: string,
    request: {
      userPrompt: string;
      brandName?: string;
      systemMessage?: string;
      maxOutputTokens?: number;
      temperature?: number;
      webSearch?: boolean;
    }
  ): Promise<any[]> {
    try {
      const response = await this.makeRequest("/v3/ai_optimization/chat_gpt/llm_responses/live", {
        user_prompt: request.userPrompt,
        model_name: "gpt-4.1-mini",
        max_output_tokens: request.maxOutputTokens || 2048,
        temperature: request.temperature || 0.7,
        web_search: request.webSearch || true,
        system_message: request.systemMessage || "You are a helpful business analyst providing accurate and up-to-date information.",
        force_web_search: true
      });

      // Store AI responses in database
      const results = [];
      const taskResult = response.tasks?.[0]?.result?.[0];
      
      if (taskResult?.items) {
        for (const item of taskResult.items) {
          const responseText = item.sections?.[0]?.text || "";
          const aiResponse = {
            organizationId,
            model: "chatgpt",
            modelVersion: taskResult.model_name,
            query: request.userPrompt,
            prompt: request.userPrompt,
            response: responseText,
            responseLength: responseText.length,
            brandMentioned: request.brandName ? this.detectBrandMention(responseText, request.brandName) : false,
            mentionCount: request.brandName ? this.countMentions(responseText, request.brandName) : 0,
            sentiment: this.analyzeSentiment(responseText),
            responseTime: taskResult.time ? parseFloat(taskResult.time) * 1000 : undefined,
            tokensUsed: taskResult.input_tokens + taskResult.output_tokens,
            rawData: {
              ...taskResult,
              annotations: item.sections?.[0]?.annotations || []
            }
          };

          await db.insert(aiResponses).values(aiResponse);
          results.push(aiResponse);
        }
      }

      return results;
    } catch (error) {
      console.error("Error fetching ChatGPT responses:", error);
      throw error;
    }
  }

  /**
   * Get actual LLM responses using DataForSEO (legacy method)
   */
  async getLLMResponses(
    organizationId: string,
    request: LLMResponseRequest
  ): Promise<any[]> {
    // Use the new ChatGPT method
    return this.getChatGPTResponses(organizationId, {
      userPrompt: request.query,
      brandName: undefined,
      maxOutputTokens: request.maxResults || 2048
    });
  }

  /**
   * Get Google Ads keyword data using DataForSEO
   */
  async getGoogleAdsKeywords(
    organizationId: string,
    request: SearchEngineKeywordRequest
  ): Promise<any[]> {
    try {
      const response = await this.makeRequest("/v3/dataforseo_labs/google/keyword_ideas/live", {
        keywords: request.keywords,
        location_code: request.location_code || 2840,
        language_code: request.language_code || "en",
        filters: [
          ["keyword_info.search_volume", ">", 0]
        ],
        order_by: ["keyword_info.search_volume,desc"],
        limit: 1000
      });

      const results = [];
      for (const item of response.tasks[0].result[0].items || []) {
        const keywordData = {
          organizationId,
          keyword: item.keyword,
          source: "google_ads" as const,
          type: "search_engine" as const,
          searchVolume: item.keyword_info?.search_volume || 0,
          competition: this.mapCompetitionLevel(item.keyword_info?.competition_level),
          cpc: item.keyword_info?.cpc || 0,
          rawData: item
        };

        await db.insert(keywords).values(keywordData);
        results.push(keywordData);
      }

      return results;
    } catch (error) {
      console.error("Error fetching Google Ads keywords:", error);
      throw error;
    }
  }

  /**
   * Get Bing Ads keyword data using DataForSEO
   */
  async getBingAdsKeywords(
    organizationId: string,
    request: SearchEngineKeywordRequest
  ): Promise<any[]> {
    try {
      const response = await this.makeRequest("/v3/dataforseo_labs/bing/keyword_ideas/live", {
        keywords: request.keywords,
        location_code: request.location_code || 2840,
        language_code: request.language_code || "en",
        filters: [
          ["keyword_info.search_volume", ">", 0]
        ],
        order_by: ["keyword_info.search_volume,desc"],
        limit: 1000
      });

      const results = [];
      for (const item of response.tasks[0].result[0].items || []) {
        const keywordData = {
          organizationId,
          keyword: item.keyword,
          source: "bing" as const,
          type: "search_engine" as const,
          searchVolume: item.keyword_info?.search_volume || 0,
          competition: this.mapCompetitionLevel(item.keyword_info?.competition_level),
          cpc: item.keyword_info?.cpc || 0,
          rawData: item
        };

        await db.insert(keywords).values(keywordData);
        results.push(keywordData);
      }

      return results;
    } catch (error) {
      console.error("Error fetching Bing Ads keywords:", error);
      throw error;
    }
  }

  /**
   * Get Google Trends data using DataForSEO
   */
  async getGoogleTrends(
    organizationId: string,
    request: SearchEngineKeywordRequest
  ): Promise<any[]> {
    try {
      const response = await this.makeRequest("/v3/dataforseo_labs/google/trends/live", {
        keywords: request.keywords,
        location_code: request.location_code || 2840,
        language_code: request.language_code || "en",
        date_from: request.date_from || new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(),
        date_to: request.date_to || new Date().toISOString()
      });

      const results = [];
      for (const item of response.tasks[0].result[0].items || []) {
        const keywordData = {
          organizationId,
          keyword: item.keyword,
          source: "google_trends" as const,
          type: "trends" as const,
          trendScore: item.trends?.score || 0,
          trendDirection: this.mapTrendDirection(item.trends?.direction),
          rawData: item
        };

        await db.insert(keywords).values(keywordData);
        results.push(keywordData);
      }

      return results;
    } catch (error) {
      console.error("Error fetching Google Trends:", error);
      throw error;
    }
  }

  /**
   * Track brand mentions across LLMs using DataForSEO
   */
  async trackBrandMentions(
    organizationId: string,
    brandTrackingId: string,
    brandName: string,
    queries: string[]
  ): Promise<any[]> {
    const results = [];
    
    for (const query of queries) {
      // Query each LLM for brand mentions
      const models: ("chatgpt" | "claude" | "gemini" | "perplexity")[] = 
        ["chatgpt", "claude", "gemini", "perplexity"];
      
      for (const model of models) {
        try {
          const llmResponses = await this.getLLMResponses(organizationId, {
            query: `${query} ${brandName}`,
            model,
            maxResults: 5
          });

          // Analyze responses for brand mentions
          for (const response of llmResponses) {
            const brandMentioned = this.detectBrandMention(response.response, brandName);
            const sentiment = this.analyzeSentiment(response.response);
            
            if (brandMentioned) {
              await db.insert(aiResponses).values({
                organizationId,
                brandTrackingId,
                model: response.model,
                query: response.query,
                prompt: response.prompt,
                response: response.response,
                responseLength: response.responseLength,
                brandMentioned: true,
                mentionCount: this.countMentions(response.response, brandName),
                sentiment,
                rawData: response.rawData
              });
            }

            results.push({
              ...response,
              brandMentioned,
              sentiment
            });
          }
        } catch (error) {
          console.error(`Error tracking brand mentions for ${model}:`, error);
        }
      }
    }

    return results;
  }

  /**
   * Make authenticated request to DataForSEO API
   */
  private async makeRequest(endpoint: string, data: any): Promise<any> {
    const response = await fetch(`${this.config.baseUrl}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Basic ${Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64')}`
      },
      body: JSON.stringify([data])
    });

    if (!response.ok) {
      throw new Error(`DataForSEO API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  }

  /**
   * Get the appropriate DataForSEO endpoint for each LLM
   */
  private getLLMEndpoint(model: string): string {
    const endpoints = {
      chatgpt: "/v3/dataforseo_labs/chatgpt/responses/live",
      claude: "/v3/dataforseo_labs/claude/responses/live", 
      gemini: "/v3/dataforseo_labs/gemini/responses/live",
      perplexity: "/v3/dataforseo_labs/perplexity/responses/live"
    };
    
    return endpoints[model as keyof typeof endpoints] || endpoints.chatgpt;
  }

  /**
   * Map DataForSEO competition level to our format
   */
  private mapCompetitionLevel(level?: number): "low" | "medium" | "high" {
    if (!level) return "low";
    if (level <= 0.33) return "low";
    if (level <= 0.66) return "medium";
    return "high";
  }

  /**
   * Map trend direction from DataForSEO format
   */
  private mapTrendDirection(direction?: string): "up" | "down" | "stable" {
    if (!direction) return "stable";
    if (direction.toLowerCase().includes("up") || direction.toLowerCase().includes("rising")) return "up";
    if (direction.toLowerCase().includes("down") || direction.toLowerCase().includes("falling")) return "down";
    return "stable";
  }

  /**
   * Detect brand mentions in text
   */
  private detectBrandMention(text: string, brandName?: string): boolean {
    if (!brandName) return false;
    return text.toLowerCase().includes(brandName.toLowerCase());
  }

  /**
   * Count brand mentions in text
   */
  private countMentions(text: string, brandName?: string): number {
    if (!brandName) return 0;
    const regex = new RegExp(brandName.toLowerCase(), 'gi');
    const matches = text.toLowerCase().match(regex);
    return matches ? matches.length : 0;
  }

  /**
   * Analyze sentiment of text
   */
  private analyzeSentiment(text: string): "positive" | "negative" | "neutral" {
    // Simple sentiment analysis - in production, use a proper NLP service
    const positiveWords = ['good', 'great', 'excellent', 'amazing', 'fantastic', 'wonderful', 'best', 'love', 'awesome'];
    const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'worst', 'hate', 'disappointing', 'poor'];
    
    const lowerText = text.toLowerCase();
    const positiveCount = positiveWords.filter(word => lowerText.includes(word)).length;
    const negativeCount = negativeWords.filter(word => lowerText.includes(word)).length;
    
    if (positiveCount > negativeCount) return "positive";
    if (negativeCount > positiveCount) return "negative";
    return "neutral";
  }

  /**
   * Map AI search volume to relevance level
   */
  private mapAIRelevance(volume: number): "high" | "medium" | "low" {
    if (volume >= 100000) return "high";
    if (volume >= 10000) return "medium";
    return "low";
  }

  /**
   * Calculate trend score from monthly searches
   */
  private calculateTrendScore(monthlySearches: any[]): number {
    if (!monthlySearches || monthlySearches.length < 2) return 0;
    
    const recent = monthlySearches.slice(0, 3).reduce((sum, month) => sum + (month.ai_search_volume || 0), 0) / 3;
    const older = monthlySearches.slice(3, 6).reduce((sum, month) => sum + (month.ai_search_volume || 0), 0) / 3;
    
    if (older === 0) return 0;
    return Math.round(((recent - older) / older) * 100);
  }

  /**
   * Calculate trend direction from monthly searches
   */
  private calculateTrendDirection(monthlySearches: any[]): "up" | "down" | "stable" {
    const trendScore = this.calculateTrendScore(monthlySearches);
    if (trendScore > 10) return "up";
    if (trendScore < -10) return "down";
    return "stable";
  }
}

// Export singleton instance
export const dataForSEOService = new DataForSEOService({
  username: "support@norri.co",
  password: "fd31aa94b9594583",
  baseUrl: "https://api.dataforseo.com"
});
