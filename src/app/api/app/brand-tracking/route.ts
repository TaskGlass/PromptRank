import { NextRequest, NextResponse } from "next/server";
import withOrganizationAuthRequired from "@/lib/auth/withOrganizationAuthRequired";
import { BrandTrackingService } from "@/lib/services/brand-tracking";
import { z } from "zod";

const createCampaignSchema = z.object({
  brandName: z.string().min(1),
  industry: z.string().min(1),
  websiteUrl: z.string().url().optional(),
});

export const GET = withOrganizationAuthRequired(async (req: NextRequest, context) => {
  const { organization } = context;
  
  try {
    const campaigns = await BrandTrackingService.getCampaigns(organization.id);
    return NextResponse.json({ campaigns });
  } catch (error) {
    console.error("Error fetching brand tracking campaigns:", error);
    return NextResponse.json(
      { error: "Failed to fetch campaigns" },
      { status: 500 }
    );
  }
});

export const POST = withOrganizationAuthRequired(async (req: NextRequest, context) => {
  const { organization } = context;
  
  try {
    const body = await req.json();
    const validatedData = createCampaignSchema.parse(body);

    const campaignId = await BrandTrackingService.createCampaign(
      organization.id,
      validatedData.brandName,
      validatedData.industry,
      validatedData.websiteUrl
    );

    return NextResponse.json({ 
      campaignId,
      message: "Brand tracking campaign created successfully"
    }, { status: 201 });
  } catch (error) {
    console.error("Error creating brand tracking campaign:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create campaign" },
      { status: 500 }
    );
  }
});