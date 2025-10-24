import { NextRequest, NextResponse } from "next/server";
import withOrganizationAuthRequired from "@/lib/auth/withOrganizationAuthRequired";
import { ContentCreationService } from "@/lib/services/content-creation";
import { z } from "zod";

const createContentSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  type: z.enum(["blog", "social", "email", "landing"]),
  keywords: z.array(z.string()).optional(),
  brandTrackingId: z.string().optional(),
});

const saveKeywordSchema = z.object({
  keyword: z.string().min(1),
  category: z.string().optional(),
  priority: z.number().min(1).max(5).optional(),
  notes: z.string().optional(),
});

export const GET = withOrganizationAuthRequired(async (req: NextRequest, context) => {
  const { organization } = context;
  const { searchParams } = new URL(req.url);
  
  const type = searchParams.get("type");
  const action = searchParams.get("action");

  try {
    if (action === "suggestions") {
      const contentType = (type as "blog" | "social" | "email" | "landing") || "blog";
      const suggestions = await ContentCreationService.generateContentSuggestions(
        organization.id,
        contentType
      );
      return NextResponse.json({ suggestions });
    }

    if (action === "analytics") {
      const analytics = await ContentCreationService.getContentAnalytics(organization.id);
      return NextResponse.json({ analytics });
    }

    // Get content pieces
    const contentPieces = await ContentCreationService.getContentPieces(organization.id);
    return NextResponse.json({ contentPieces });
  } catch (error) {
    console.error("Error fetching content:", error);
    return NextResponse.json(
      { error: "Failed to fetch content" },
      { status: 500 }
    );
  }
});

export const POST = withOrganizationAuthRequired(async (req: NextRequest, context) => {
  const { organization } = context;
  
  try {
    const body = await req.json();
    const { action, ...data } = body;

    switch (action) {
      case "create":
        const validatedData = createContentSchema.parse(data);
        const contentId = await ContentCreationService.createContentPiece(
          organization.id,
          validatedData.title,
          validatedData.content,
          validatedData.type,
          validatedData.keywords || [],
          validatedData.brandTrackingId
        );
        return NextResponse.json({ contentId }, { status: 201 });

      case "save_keyword":
        const keywordData = saveKeywordSchema.parse(data);
        const keywordId = await ContentCreationService.saveKeyword(
          organization.id,
          keywordData.keyword,
          keywordData.category || "research",
          keywordData.priority || 1,
          keywordData.notes
        );
        return NextResponse.json({ keywordId }, { status: 201 });

      case "generate_ai":
        const { prompt, contentType } = data;
        const aiContent = await ContentCreationService.generateAIContent(
          organization.id,
          prompt,
          contentType || "blog"
        );
        return NextResponse.json({ content: aiContent });

      default:
        return NextResponse.json(
          { error: "Invalid action" },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Error creating content:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create content" },
      { status: 500 }
    );
  }
});
