import type { Campaign, PlatformLaunchResult } from "../types";

/**
 * Meta Marketing API launcher.
 * Wire once env vars (META_ACCESS_TOKEN, META_AD_ACCOUNT_ID, META_PAGE_ID) are present.
 * Docs: https://developers.facebook.com/docs/marketing-api/
 */
export async function launchMetaCampaign(campaign: Campaign): Promise<PlatformLaunchResult> {
  const token = process.env.META_ACCESS_TOKEN;
  const accountId = process.env.META_AD_ACCOUNT_ID;
  const pageId = process.env.META_PAGE_ID;

  if (!token || !accountId || !pageId) {
    return { status: "failed", error: "Meta credentials not configured" };
  }

  try {
    // 1. Create campaign
    const campaignRes = await fetch(`https://graph.facebook.com/v21.0/act_${accountId}/campaigns`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: `${campaign.productName} · AdFlow`,
        objective: "OUTCOME_TRAFFIC",
        status: "PAUSED",
        special_ad_categories: [],
        access_token: token,
      }),
    });
    const campaignData = await campaignRes.json();
    if (!campaignRes.ok) throw new Error(campaignData.error?.message || "Campaign create failed");

    // 2. Create ad set with audience and budget
    const adSetRes = await fetch(`https://graph.facebook.com/v21.0/act_${accountId}/adsets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: `${campaign.productName} - Main`,
        campaign_id: campaignData.id,
        daily_budget: Math.round(campaign.dailyBudgetUsd * 100),
        billing_event: "IMPRESSIONS",
        optimization_goal: "LINK_CLICKS",
        bid_strategy: "LOWEST_COST_WITHOUT_CAP",
        targeting: {
          age_min: campaign.audience.ageMin,
          age_max: campaign.audience.ageMax,
          genders: campaign.audience.gender === "all" ? [1, 2] : campaign.audience.gender === "male" ? [1] : [2],
          geo_locations: { countries: campaign.audience.locations },
          interests: campaign.audience.interests.map((name) => ({ name })),
        },
        start_time: campaign.startDate,
        end_time: campaign.endDate,
        status: "PAUSED",
        access_token: token,
      }),
    });
    const adSetData = await adSetRes.json();
    if (!adSetRes.ok) throw new Error(adSetData.error?.message || "Ad set create failed");

    // 3. Upload each creative + create ads (simplified: caller should iterate)
    // This stub returns after the ad set is ready; full creative upload lives in a
    // separate helper to keep this file focused.

    return {
      status: "launched",
      externalCampaignId: campaignData.id,
      launchedAt: new Date().toISOString(),
    };
  } catch (err) {
    return { status: "failed", error: err instanceof Error ? err.message : String(err) };
  }
}
