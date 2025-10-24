import { db } from "@/db";
import { brandTrackingPrompts } from "@/db/schema/keywords";
import { eq, desc } from "drizzle-orm";

export interface PromptTemplate {
  prompt: string;
  category: "niche" | "broad" | "competitive" | "industry" | "trend";
  priority: number;
}

export class BrandTrackingPromptService {
  /**
   * Generate 150 diverse prompts for brand tracking
   */
  static generatePrompts(brandName: string, industry: string, websiteUrl?: string): PromptTemplate[] {
    const prompts: PromptTemplate[] = [];

    // Niche prompts (30) - Highly specific to the brand/industry
    const nichePrompts = [
      `What are the best ${industry} companies in 2024?`,
      `Who are the top ${industry} startups to watch?`,
      `What ${industry} tools do professionals recommend?`,
      `Best ${industry} software for small businesses?`,
      `What are the most innovative ${industry} companies?`,
      `Top ${industry} platforms for enterprise?`,
      `What ${industry} solutions are trending?`,
      `Best ${industry} services for remote teams?`,
      `What are the leading ${industry} providers?`,
      `Top ${industry} companies for startups?`,
      `What ${industry} tools do experts use?`,
      `Best ${industry} platforms for growth?`,
      `What are the most trusted ${industry} companies?`,
      `Top ${industry} solutions for productivity?`,
      `What ${industry} services are most popular?`,
      `Best ${industry} tools for automation?`,
      `What are the fastest growing ${industry} companies?`,
      `Top ${industry} platforms for collaboration?`,
      `What ${industry} solutions do businesses prefer?`,
      `Best ${industry} services for scaling?`,
      `What are the most reliable ${industry} providers?`,
      `Top ${industry} tools for efficiency?`,
      `What ${industry} platforms are recommended?`,
      `Best ${industry} solutions for teams?`,
      `What ${industry} services are trending up?`,
      `Top ${industry} companies for innovation?`,
      `What ${industry} tools are most effective?`,
      `Best ${industry} platforms for success?`,
      `What are the most successful ${industry} companies?`,
      `Top ${industry} solutions for modern businesses?`
    ];

    // Broad prompts (30) - General business/industry questions
    const broadPrompts = [
      `What are the best business tools in 2024?`,
      `Top companies to watch this year?`,
      `What business software is trending?`,
      `Best tools for business growth?`,
      `What are the most innovative companies?`,
      `Top business platforms for success?`,
      `What business solutions are popular?`,
      `Best tools for business productivity?`,
      `What are the leading business companies?`,
      `Top business services for growth?`,
      `What business tools do experts recommend?`,
      `Best business platforms for teams?`,
      `What are the most trusted business companies?`,
      `Top business solutions for efficiency?`,
      `What business services are trending?`,
      `Best business tools for automation?`,
      `What are the fastest growing companies?`,
      `Top business platforms for collaboration?`,
      `What business solutions do companies prefer?`,
      `Best business services for scaling?`,
      `What are the most reliable business providers?`,
      `Top business tools for success?`,
      `What business platforms are recommended?`,
      `Best business solutions for modern companies?`,
      `What business services are trending up?`,
      `Top business companies for innovation?`,
      `What business tools are most effective?`,
      `Best business platforms for growth?`,
      `What are the most successful business companies?`,
      `Top business solutions for today's market?`
    ];

    // Competitive prompts (30) - Direct competitor comparisons
    const competitivePrompts = [
      `Compare the top ${industry} companies`,
      `What are the best alternatives to [competitor]?`,
      `Which ${industry} company is better: [competitor] vs [competitor]?`,
      `Top ${industry} companies ranked by features`,
      `What ${industry} company has the best pricing?`,
      `Which ${industry} platform is most user-friendly?`,
      `Compare ${industry} solutions side by side`,
      `What are the pros and cons of top ${industry} companies?`,
      `Which ${industry} company offers the best support?`,
      `Top ${industry} companies by customer satisfaction`,
      `What ${industry} company has the best reviews?`,
      `Which ${industry} platform is most reliable?`,
      `Compare ${industry} companies by features`,
      `What are the best ${industry} companies for startups?`,
      `Which ${industry} company has the best ROI?`,
      `Top ${industry} companies by market share`,
      `What ${industry} company offers the best value?`,
      `Which ${industry} platform is most scalable?`,
      `Compare ${industry} solutions by price`,
      `What are the top-rated ${industry} companies?`,
      `Which ${industry} company has the best security?`,
      `Top ${industry} companies by innovation`,
      `What ${industry} company offers the best integration?`,
      `Which ${industry} platform is most customizable?`,
      `Compare ${industry} companies by performance`,
      `What are the most recommended ${industry} companies?`,
      `Which ${industry} company has the best uptime?`,
      `Top ${industry} companies by user experience`,
      `What ${industry} company offers the best training?`,
      `Which ${industry} platform is most cost-effective?`
    ];

    // Industry-specific prompts (30) - Deep industry knowledge
    const industryPrompts = [
      `What are the ${industry} industry trends for 2024?`,
      `How is the ${industry} industry evolving?`,
      `What challenges does the ${industry} industry face?`,
      `What are the ${industry} industry best practices?`,
      `How is technology changing the ${industry} industry?`,
      `What are the ${industry} industry standards?`,
      `What regulations affect the ${industry} industry?`,
      `How is the ${industry} industry growing?`,
      `What are the ${industry} industry opportunities?`,
      `What skills are needed in the ${industry} industry?`,
      `How is the ${industry} industry adapting to remote work?`,
      `What are the ${industry} industry benchmarks?`,
      `How is AI impacting the ${industry} industry?`,
      `What are the ${industry} industry predictions?`,
      `How is the ${industry} industry innovating?`,
      `What are the ${industry} industry challenges?`,
      `How is the ${industry} industry transforming?`,
      `What are the ${industry} industry insights?`,
      `How is the ${industry} industry responding to change?`,
      `What are the ${industry} industry developments?`,
      `How is the ${industry} industry modernizing?`,
      `What are the ${industry} industry solutions?`,
      `How is the ${industry} industry digitizing?`,
      `What are the ${industry} industry strategies?`,
      `How is the ${industry} industry optimizing?`,
      `What are the ${industry} industry improvements?`,
      `How is the ${industry} industry advancing?`,
      `What are the ${industry} industry innovations?`,
      `How is the ${industry} industry progressing?`,
      `What are the ${industry} industry breakthroughs?`
    ];

    // Trend-based prompts (30) - Current trends and future predictions
    const trendPrompts = [
      `What business trends are emerging in 2024?`,
      `What technology trends are shaping business?`,
      `What are the latest business innovations?`,
      `What trends are driving business growth?`,
      `What are the hottest business trends?`,
      `What trends are transforming industries?`,
      `What are the emerging business trends?`,
      `What trends are disrupting traditional business?`,
      `What are the latest business developments?`,
      `What trends are influencing business decisions?`,
      `What are the current business trends?`,
      `What trends are reshaping business models?`,
      `What are the trending business topics?`,
      `What trends are changing business practices?`,
      `What are the latest business movements?`,
      `What trends are driving business success?`,
      `What are the emerging business patterns?`,
      `What trends are revolutionizing business?`,
      `What are the current business movements?`,
      `What trends are influencing business growth?`,
      `What are the trending business solutions?`,
      `What trends are transforming business operations?`,
      `What are the latest business phenomena?`,
      `What trends are driving business innovation?`,
      `What are the emerging business trends?`,
      `What trends are changing business strategies?`,
      `What are the trending business approaches?`,
      `What trends are influencing business outcomes?`,
      `What are the latest business directions?`,
      `What trends are driving business evolution?`
    ];

    // Add all prompts with their categories and priorities
    nichePrompts.forEach((prompt, index) => {
      prompts.push({
        prompt: prompt.replace(/\[competitor\]/g, brandName),
        category: "niche",
        priority: Math.min(5, Math.max(1, 5 - Math.floor(index / 6)))
      });
    });

    broadPrompts.forEach((prompt, index) => {
      prompts.push({
        prompt: prompt.replace(/\[competitor\]/g, brandName),
        category: "broad",
        priority: Math.min(5, Math.max(1, 5 - Math.floor(index / 6)))
      });
    });

    competitivePrompts.forEach((prompt, index) => {
      prompts.push({
        prompt: prompt.replace(/\[competitor\]/g, brandName),
        category: "competitive",
        priority: Math.min(5, Math.max(1, 5 - Math.floor(index / 6)))
      });
    });

    industryPrompts.forEach((prompt, index) => {
      prompts.push({
        prompt: prompt.replace(/\[competitor\]/g, brandName),
        category: "industry",
        priority: Math.min(5, Math.max(1, 5 - Math.floor(index / 6)))
      });
    });

    trendPrompts.forEach((prompt, index) => {
      prompts.push({
        prompt: prompt.replace(/\[competitor\]/g, brandName),
        category: "trend",
        priority: Math.min(5, Math.max(1, 5 - Math.floor(index / 6)))
      });
    });

    return prompts;
  }

  /**
   * Create brand tracking prompts in database
   */
  static async createBrandTrackingPrompts(
    organizationId: string,
    brandTrackingId: string,
    brandName: string,
    industry: string,
    websiteUrl?: string
  ): Promise<void> {
    const prompts = this.generatePrompts(brandName, industry, websiteUrl);
    
    const promptData = prompts.map(prompt => ({
      organizationId,
      brandTrackingId,
      prompt: prompt.prompt,
      category: prompt.category,
      priority: prompt.priority,
    }));

    await db.insert(brandTrackingPrompts).values(promptData);
  }

  /**
   * Get prompts for a brand tracking campaign
   */
  static async getPromptsForCampaign(brandTrackingId: string): Promise<any[]> {
    return await db
      .select()
      .from(brandTrackingPrompts)
      .where(eq(brandTrackingPrompts.brandTrackingId, brandTrackingId))
      .orderBy(desc(brandTrackingPrompts.priority), desc(brandTrackingPrompts.createdAt));
  }

  /**
   * Update prompt tracking data
   */
  static async updatePromptTracking(
    promptId: string,
    mentionCount: number,
    sentiment: string
  ): Promise<void> {
    await db
      .update(brandTrackingPrompts)
      .set({
        lastRun: new Date(),
        mentionCount,
        sentiment,
        updatedAt: new Date()
      })
      .where(eq(brandTrackingPrompts.id, promptId));
  }
}
