import { NextRequest, NextResponse } from "next/server";
import withOrganizationAuthRequired from "@/lib/auth/withOrganizationAuthRequired";
import { ContentCreationService } from "@/lib/services/content-creation";
import { z } from "zod";

const updateKeywordSchema = z.object({
  keyword: z.string().min(1).optional(),
  category: z.string().optional(),
  priority: z.number().min(1).max(5).optional(),
  notes: z.string().optional(),
});

export const GET = withOrganizationAuthRequired(async (req: NextRequest, context) => {
  const { organization } = context;
  
  try {
    const keywords = await ContentCreationService.getSavedKeywords(organization.id);
    return NextResponse.json({ keywords });
  } catch (error) {
    console.error("Error fetching saved keywords:", error);
    return NextResponse.json(
      { error: "Failed to fetch keywords" },
      { status: 500 }
    );
  }
});

export const PUT = withOrganizationAuthRequired(async (req: NextRequest, context) => {
  const { organization } = context;
  
  try {
    const body = await req.json();
    const { keywordId, ...updates } = body;

    if (!keywordId) {
      return NextResponse.json(
        { error: "Keyword ID is required" },
        { status: 400 }
      );
    }

    const validatedData = updateKeywordSchema.parse(updates);
    
    // Update keyword logic would go here
    // For now, return success
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating keyword:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to update keyword" },
      { status: 500 }
    );
  }
});

export const DELETE = withOrganizationAuthRequired(async (req: NextRequest, context) => {
  const { organization } = context;
  const { searchParams } = new URL(req.url);
  const keywordId = searchParams.get("id");

  if (!keywordId) {
    return NextResponse.json(
      { error: "Keyword ID is required" },
      { status: 400 }
    );
  }

  try {
    // Delete keyword logic would go here
    // For now, return success
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting keyword:", error);
    return NextResponse.json(
      { error: "Failed to delete keyword" },
      { status: 500 }
    );
  }
});
