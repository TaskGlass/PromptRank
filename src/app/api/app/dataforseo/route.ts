import { NextRequest, NextResponse } from "next/server";
import withOrganizationAuthRequired from "@/lib/auth/withOrganizationAuthRequired";
import { dataForSEOService } from "@/lib/services/dataforseo";
import { z } from "zod";

const keywordResearchSchema = z.object({
  keywords: z.array(z.string()).min(1),
  sources: z.array(z.enum(["chatgpt", "claude", "gemini", "perplexity", "google_ads", "bing", "google_trends"])).optional(),
  location_code: z.number().optional(),
  language_code: z.string().optional(),
});

const brandTrackingSchema = z.object({
  brandTrackingId: z.string(),
  queries: z.array(z.string()).min(1),
  models: z.array(z.enum(["chatgpt", "claude", "gemini", "perplexity"])).optional(),
});

export const POST = withOrganizationAuthRequired(async (req: NextRequest, context) => {
  const { organization } = context;
  
  try {
    const body = await req.json();
    const { action, ...data } = body;

    switch (action) {
      case "keyword_research":
        const keywordData = keywordResearchSchema.parse(data);
        const keywordResults = await dataForSEOService.getAIKeywordVolume(
          organization.id,
          keywordData
        );
        return NextResponse.json({ results: keywordResults });

      case "search_engine_keywords":
        const searchData = keywordResearchSchema.parse(data);
        const searchResults = [];
        
        if (searchData.sources?.includes("google_ads")) {
          const googleResults = await dataForSEOService.getGoogleAdsKeywords(
            organization.id,
            searchData
          );
          searchResults.push(...googleResults);
        }
        
        if (searchData.sources?.includes("bing")) {
          const bingResults = await dataForSEOService.getBingAdsKeywords(
            organization.id,
            searchData
          );
          searchResults.push(...bingResults);
        }
        
        if (searchData.sources?.includes("google_trends")) {
          const trendsResults = await dataForSEOService.getGoogleTrends(
            organization.id,
            searchData
          );
          searchResults.push(...trendsResults);
        }
        
        return NextResponse.json({ results: searchResults });

      case "llm_responses":
        const llmData = z.object({
          query: z.string(),
          model: z.enum(["chatgpt", "claude", "gemini", "perplexity"]),
          maxResults: z.number().optional(),
        }).parse(data);
        
        const llmResults = await dataForSEOService.getLLMResponses(
          organization.id,
          llmData
        );
        return NextResponse.json({ results: llmResults });

      case "brand_tracking":
        const brandData = brandTrackingSchema.parse(data);
        const brandResults = await dataForSEOService.trackBrandMentions(
          organization.id,
          brandData.brandTrackingId,
          brandData.queries,
          brandData.models
        );
        return NextResponse.json({ results: brandResults });

      default:
        return NextResponse.json(
          { error: "Invalid action" },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("DataForSEO API error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "DataForSEO API error" },
      { status: 500 }
    );
  }
});
