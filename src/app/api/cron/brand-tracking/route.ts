import { NextRequest, NextResponse } from "next/server";
import { BrandTrackingService } from "@/lib/services/brand-tracking";

export async function POST(req: NextRequest) {
  try {
    // Verify this is a legitimate cron request
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("Starting daily brand tracking...");
    
    // Run daily tracking for all active campaigns
    await BrandTrackingService.runDailyTrackingForAllCampaigns();
    
    console.log("Daily brand tracking completed successfully");
    
    return NextResponse.json({ 
      success: true, 
      message: "Daily brand tracking completed",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error in daily brand tracking cron job:", error);
    return NextResponse.json(
      { 
        error: "Daily brand tracking failed",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
