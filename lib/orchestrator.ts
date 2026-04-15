import type { Campaign, PlatformLaunchResult, Platform } from "./types";
import { updateCampaign } from "./store";
import { launchMetaCampaign } from "./integrations/meta";
import { launchGoogleAdsCampaign } from "./integrations/google-ads";
import { launchYouTubeAdsCampaign } from "./integrations/youtube-ads";
import { runSeoSetup } from "./integrations/seo";

/**
 * Fan out a campaign launch across all selected platforms.
 * Each platform runs in parallel; results are merged back onto the campaign.
 */
export async function launchCampaign(campaign: Campaign) {
  updateCampaign(campaign.id, { status: "launching" });

  const launchers: Record<Platform, (c: Campaign) => Promise<PlatformLaunchResult>> = {
    seo: runSeoSetup,
    meta: launchMetaCampaign,
    google: launchGoogleAdsCampaign,
    youtube: launchYouTubeAdsCampaign,
  };

  const results = await Promise.all(
    campaign.platforms.map(async (p) => {
      try {
        const r = await launchers[p](campaign);
        return [p, r] as const;
      } catch (err) {
        return [p, { status: "failed" as const, error: err instanceof Error ? err.message : String(err) }] as const;
      }
    })
  );

  const launchResults: Partial<Record<Platform, PlatformLaunchResult>> = {};
  for (const [p, r] of results) launchResults[p] = r;

  const anyFailed = Object.values(launchResults).some((r) => r?.status === "failed");
  const allLaunched = Object.values(launchResults).every((r) => r?.status === "launched");

  updateCampaign(campaign.id, {
    launchResults,
    status: allLaunched ? "running" : anyFailed ? "failed" : "launching",
  });
}
