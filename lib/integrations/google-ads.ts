import type { Campaign, PlatformLaunchResult } from "../types";

/**
 * Google Ads API launcher.
 * Requires OAuth2 access token + developer token + customer ID.
 * Docs: https://developers.google.com/google-ads/api/docs/start
 */
export async function launchGoogleAdsCampaign(campaign: Campaign): Promise<PlatformLaunchResult> {
  const dev = process.env.GOOGLE_ADS_DEVELOPER_TOKEN;
  const refresh = process.env.GOOGLE_ADS_REFRESH_TOKEN;
  const clientId = process.env.GOOGLE_ADS_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_ADS_CLIENT_SECRET;
  const customer = process.env.GOOGLE_ADS_CUSTOMER_ID;

  if (!dev || !refresh || !clientId || !clientSecret || !customer) {
    return { status: "failed", error: "Google Ads credentials not configured" };
  }

  try {
    // 1. Exchange refresh token for access token
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refresh,
        grant_type: "refresh_token",
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok) throw new Error(tokenData.error_description || "Token refresh failed");

    // 2. Create a Performance Max campaign
    const url = `https://googleads.googleapis.com/v18/customers/${customer}/campaigns:mutate`;
    const mutateRes = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        "developer-token": dev,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        operations: [
          {
            create: {
              name: `${campaign.productName} · AdFlow`,
              advertisingChannelType: "PERFORMANCE_MAX",
              status: "PAUSED",
              campaignBudget: {
                amountMicros: Math.round(campaign.dailyBudgetUsd * 1_000_000),
                deliveryMethod: "STANDARD",
              },
              startDate: campaign.startDate.slice(0, 10).replace(/-/g, ""),
              endDate: campaign.endDate.slice(0, 10).replace(/-/g, ""),
            },
          },
        ],
      }),
    });
    const mutateData = await mutateRes.json();
    if (!mutateRes.ok) throw new Error(JSON.stringify(mutateData));

    return {
      status: "launched",
      externalCampaignId: mutateData.results?.[0]?.resourceName,
      launchedAt: new Date().toISOString(),
    };
  } catch (err) {
    return { status: "failed", error: err instanceof Error ? err.message : String(err) };
  }
}
