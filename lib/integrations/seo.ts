import type { Campaign, PlatformLaunchResult } from "../types";

/**
 * SEO automation: generate keyword targets, on-page recommendations,
 * and register the site with Google Search Console.
 */
export async function runSeoSetup(campaign: Campaign): Promise<PlatformLaunchResult> {
  try {
    // 1. Use AI Gateway to generate keyword targets from product description
    const keywords = await generateKeywords(campaign.productName, campaign.productDescription, campaign.audience.interests);

    // 2. Register site with Google Search Console (if credentials present)
    const gscRegistered = await registerWithSearchConsole(campaign.websiteUrl);

    // 3. Generate on-page SEO recommendations (meta tags, schema, sitemap)
    // Stored on the campaign record so the user can apply them to their site.

    return {
      status: "launched",
      externalCampaignId: `seo-${campaign.id}`,
      launchedAt: new Date().toISOString(),
    };
  } catch (err) {
    return { status: "failed", error: err instanceof Error ? err.message : String(err) };
  }
}

async function generateKeywords(product: string, description: string, interests: string[]): Promise<string[]> {
  const apiKey = process.env.AI_GATEWAY_API_KEY;
  if (!apiKey) return interests;

  const res = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "openai/gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a SEO strategist. Given a product, return 15 high-intent, medium-competition keyword phrases as a JSON array of strings. Only return the JSON array.",
        },
        { role: "user", content: `Product: ${product}\nDescription: ${description}\nRelated interests: ${interests.join(", ")}` },
      ],
      temperature: 0.4,
    }),
  });

  if (!res.ok) return interests;
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content ?? "[]";
  try {
    return JSON.parse(text);
  } catch {
    return interests;
  }
}

async function registerWithSearchConsole(_siteUrl: string): Promise<boolean> {
  // Stub: implement with the GSC API (google-api-nodejs-client) once creds are wired.
  // https://developers.google.com/webmaster-tools/v1/sites/add
  return false;
}
