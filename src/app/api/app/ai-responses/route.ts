import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { aiResponses, brandTracking } from "@/db/schema/keywords";
import { eq, and, desc } from "drizzle-orm";
import withOrganizationAuthRequired from "@/lib/auth/withOrganizationAuthRequired";
import { z } from "zod";

const createAIResponseSchema = z.object({
  brandTrackingId: z.string().optional(),
  model: z.enum(["chatgpt", "claude", "gemini", "perplexity"]),
  modelVersion: z.string().optional(),
  query: z.string().min(1),
  prompt: z.string().min(1),
  response: z.string().min(1),
  responseLength: z.number().optional(),
  brandMentioned: z.boolean().default(false),
  mentionCount: z.number().default(0),
  sentiment: z.enum(["positive", "negative", "neutral"]).optional(),
  responseTime: z.number().optional(),
  tokensUsed: z.number().optional(),
});

export const GET = withOrganizationAuthRequired(async (req: NextRequest, context) => {
  const { organization } = context;
  const { searchParams } = new URL(req.url);
  
  const model = searchParams.get("model");
  const brandTrackingId = searchParams.get("brandTrackingId");
  const limit = parseInt(searchParams.get("limit") || "50");
  const offset = parseInt(searchParams.get("offset") || "0");

  try {
    let query = db
      .select()
      .from(aiResponses)
      .where(eq(aiResponses.organizationId, organization.id));

    if (model) {
      query = query.where(eq(aiResponses.model, model as any));
    }

    if (brandTrackingId) {
      query = query.where(eq(aiResponses.brandTrackingId, brandTrackingId));
    }

    const results = await query
      .orderBy(desc(aiResponses.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      responses: results,
      total: results.length,
      limit,
      offset,
    });
  } catch (error) {
    console.error("Error fetching AI responses:", error);
    return NextResponse.json(
      { error: "Failed to fetch AI responses" },
      { status: 500 }
    );
  }
});

export const POST = withOrganizationAuthRequired(async (req: NextRequest, context) => {
  const { organization } = context;
  
  try {
    const body = await req.json();
    const validatedData = createAIResponseSchema.parse(body);

    const newResponse = await db
      .insert(aiResponses)
      .values({
        ...validatedData,
        organizationId: organization.id,
      })
      .returning();

    // Update brand tracking metrics if brand was mentioned
    if (validatedData.brandMentioned && validatedData.brandTrackingId) {
      await db
        .update(brandTracking)
        .set({
          totalMentions: db.$count(brandTracking.totalMentions) + 1,
          lastChecked: new Date(),
        })
        .where(eq(brandTracking.id, validatedData.brandTrackingId));
    }

    return NextResponse.json(newResponse[0], { status: 201 });
  } catch (error) {
    console.error("Error creating AI response:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create AI response" },
      { status: 500 }
    );
  }
});
