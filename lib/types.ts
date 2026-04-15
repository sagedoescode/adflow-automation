export type Platform = "seo" | "meta" | "google" | "youtube";

export type Gender = "all" | "male" | "female";

export interface AudienceTarget {
  ageMin: number;
  ageMax: number;
  gender: Gender;
  locations: string[];      // Country codes or city names
  interests: string[];      // Free-text interests / keywords
  languages?: string[];
}

export interface Creative {
  id: string;
  url: string;              // Hosted on Vercel Blob
  type: "image" | "video";
  name: string;
  headline?: string;
  primaryText?: string;
  cta?: string;
}

export interface Campaign {
  id: string;
  createdAt: string;
  status: "draft" | "launching" | "running" | "paused" | "completed" | "failed";

  // User-provided inputs
  websiteUrl: string;
  productName: string;
  productDescription: string;
  platforms: Platform[];
  creatives: Creative[];
  audience: AudienceTarget;

  // Budget & duration
  dailyBudgetUsd: number;
  totalBudgetUsd: number;
  startDate: string;        // ISO date
  endDate: string;          // ISO date
  durationDays: number;

  // Platform launch results
  launchResults?: Partial<Record<Platform, PlatformLaunchResult>>;
}

export interface PlatformLaunchResult {
  status: "pending" | "launched" | "failed";
  externalCampaignId?: string;
  error?: string;
  launchedAt?: string;
}
