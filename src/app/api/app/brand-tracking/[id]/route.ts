import { NextRequest, NextResponse } from "next/server";
import withOrganizationAuthRequired from "@/lib/auth/withOrganizationAuthRequired";
import { BrandTrackingService } from "@/lib/services/brand-tracking";

export const GET = withOrganizationAuthRequired(async (req: NextRequest, context) => {
  const { organization } = context;
  const { params } = context;
  const campaignId = params.id;

  try {
    const analytics = await BrandTrackingService.getCampaignAnalytics(campaignId);
    
    // Verify the campaign belongs to the organization
    if (analytics.campaign.organizationId !== organization.id) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ analytics });
  } catch (error) {
    console.error("Error fetching brand tracking analytics:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
});

export const POST = withOrganizationAuthRequired(async (req: NextRequest, context) => {
  const { organization } = context;
  const { params } = context;
  const campaignId = params.id;

  try {
    // Verify the campaign belongs to the organization
    const campaign = await BrandTrackingService.getCampaign(campaignId);
    if (!campaign || campaign.organizationId !== organization.id) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 }
      );
    }

    // Run manual tracking
    await BrandTrackingService.runDailyTracking(campaignId);
    
    return NextResponse.json({ 
      message: "Brand tracking completed successfully",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error running brand tracking:", error);
    return NextResponse.json(
      { error: "Failed to run brand tracking" },
      { status: 500 }
    );
  }
});
