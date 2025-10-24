import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { keywords, keywordCampaigns } from "@/db/schema/keywords";
import { eq, and, desc } from "drizzle-orm";
import withOrganizationAuthRequired from "@/lib/auth/withOrganizationAuthRequired";
import { z } from "zod";

const createKeywordSchema = z.object({
  keyword: z.string().min(1),
  source: z.enum(["chatgpt", "claude", "gemini", "perplexity", "google_ads", "bing", "google_trends"]),
  type: z.enum(["ai_tool", "search_engine", "trends"]),
  searchVolume: z.number().optional(),
  competition: z.string().optional(),
  cpc: z.number().optional(),
  aiMentions: z.number().optional(),
  aiRelevance: z.string().optional(),
  trendScore: z.number().optional(),
  trendDirection: z.string().optional(),
  rawData: z.any().optional(),
});

export const GET = withOrganizationAuthRequired(async (req: NextRequest, context) => {
  const { organization } = context;
  const { searchParams } = new URL(req.url);
  
  const source = searchParams.get("source");
  const type = searchParams.get("type");
  const limit = parseInt(searchParams.get("limit") || "50");
  const offset = parseInt(searchParams.get("offset") || "0");

  try {
    let query = db
      .select()
      .from(keywords)
      .where(
        and(
          eq(keywords.organizationId, organization.id),
          eq(keywords.isActive, true)
        )
      );

    if (source) {
      query = query.where(eq(keywords.source, source as any));
    }

    if (type) {
      query = query.where(eq(keywords.type, type as any));
    }

    const results = await query
      .orderBy(desc(keywords.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      keywords: results,
      total: results.length,
      limit,
      offset,
    });
  } catch (error) {
    console.error("Error fetching keywords:", error);
    return NextResponse.json(
      { error: "Failed to fetch keywords" },
      { status: 500 }
    );
  }
});

export const POST = withOrganizationAuthRequired(async (req: NextRequest, context) => {
  const { organization } = context;
  
  try {
    const body = await req.json();
    const validatedData = createKeywordSchema.parse(body);

    const newKeyword = await db
      .insert(keywords)
      .values({
        ...validatedData,
        organizationId: organization.id,
      })
      .returning();

    return NextResponse.json(newKeyword[0], { status: 201 });
  } catch (error) {
    console.error("Error creating keyword:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create keyword" },
      { status: 500 }
    );
  }
});
