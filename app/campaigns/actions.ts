"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { saveCampaign } from "@/lib/store";
import { launchCampaign } from "@/lib/orchestrator";
import type { Campaign, Platform } from "@/lib/types";

const schema = z.object({
  websiteUrl: z.string().url(),
  productName: z.string().min(2),
  productDescription: z.string().min(10),
  platforms: z.array(z.enum(["seo", "meta", "google", "youtube"])).min(1),
  ageMin: z.number().min(13).max(80),
  ageMax: z.number().min(13).max(80),
  gender: z.enum(["all", "male", "female"]),
  locations: z.array(z.string()).min(1),
  interests: z.array(z.string()).min(1),
  dailyBudgetUsd: z.number().min(1),
  durationDays: z.number().min(1).max(365),
  startDate: z.string(),
  creatives: z.array(z.object({
    id: z.string(),
    url: z.string().url(),
    type: z.enum(["image", "video"]),
    name: z.string(),
    headline: z.string().optional(),
    primaryText: z.string().optional(),
    cta: z.string().optional(),
  })),
});

export async function createCampaignAction(input: unknown) {
  const parsed = schema.parse(input);

  const start = new Date(parsed.startDate);
  const end = new Date(start.getTime() + parsed.durationDays * 24 * 60 * 60 * 1000);
  const id = crypto.randomUUID();

  const campaign: Campaign = {
    id,
    createdAt: new Date().toISOString(),
    status: "draft",
    websiteUrl: parsed.websiteUrl,
    productName: parsed.productName,
    productDescription: parsed.productDescription,
    platforms: parsed.platforms as Platform[],
    creatives: parsed.creatives,
    audience: {
      ageMin: parsed.ageMin,
      ageMax: parsed.ageMax,
      gender: parsed.gender,
      locations: parsed.locations,
      interests: parsed.interests,
    },
    dailyBudgetUsd: parsed.dailyBudgetUsd,
    totalBudgetUsd: parsed.dailyBudgetUsd * parsed.durationDays,
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    durationDays: parsed.durationDays,
  };

  saveCampaign(campaign);
  // Fire-and-forget launch (Fluid Compute will keep running after response returns
  // thanks to graceful shutdown; for long work, move to Vercel Queues).
  launchCampaign(campaign).catch((err) => console.error("launch error", err));

  redirect(`/campaigns/${id}`);
}
