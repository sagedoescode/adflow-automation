"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { ArrowLeft, Upload, Plus, X, Search, Target, DollarSign, Calendar, Sparkles } from "lucide-react";
import { createCampaignAction } from "../actions";
import type { Platform, Gender } from "@/lib/types";

const PLATFORMS: { id: Platform; label: string; desc: string }[] = [
  { id: "seo", label: "SEO", desc: "Keyword targets + Search Console" },
  { id: "meta", label: "Meta Ads", desc: "Facebook + Instagram" },
  { id: "google", label: "Google Ads", desc: "Search, Display, PMax" },
  { id: "youtube", label: "YouTube Ads", desc: "In-stream + bumper" },
];

const POPULAR_COUNTRIES = ["US", "CA", "GB", "IE", "DE", "FR", "ES", "IT", "NL", "BR", "MX", "AU"];

export default function NewCampaignPage() {
  const [pending, startTransition] = useTransition();

  const [websiteUrl, setWebsiteUrl] = useState("");
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [platforms, setPlatforms] = useState<Platform[]>(["seo", "meta", "google"]);
  const [ageMin, setAgeMin] = useState(25);
  const [ageMax, setAgeMax] = useState(45);
  const [gender, setGender] = useState<Gender>("all");
  const [locations, setLocations] = useState<string[]>(["US"]);
  const [interestInput, setInterestInput] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [dailyBudgetUsd, setDailyBudgetUsd] = useState(25);
  const [durationDays, setDurationDays] = useState(14);
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [creativeUrl, setCreativeUrl] = useState("");

  function togglePlatform(p: Platform) {
    setPlatforms((cur) => (cur.includes(p) ? cur.filter((x) => x !== p) : [...cur, p]));
  }
  function toggleLocation(c: string) {
    setLocations((cur) => (cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c]));
  }
  function addInterest() {
    if (interestInput.trim() && !interests.includes(interestInput.trim())) {
      setInterests([...interests, interestInput.trim()]);
      setInterestInput("");
    }
  }

  function submit() {
    if (!websiteUrl || !productName || !productDescription) {
      toast.error("Website, product name, and description are required.");
      return;
    }
    if (platforms.length === 0) {
      toast.error("Pick at least one channel.");
      return;
    }
    if (locations.length === 0 || interests.length === 0) {
      toast.error("Add at least one location and one interest.");
      return;
    }

    startTransition(async () => {
      try {
        await createCampaignAction({
          websiteUrl,
          productName,
          productDescription,
          platforms,
          ageMin,
          ageMax,
          gender,
          locations,
          interests,
          dailyBudgetUsd,
          durationDays,
          startDate: new Date(startDate).toISOString(),
          creatives: creativeUrl
            ? [{ id: crypto.randomUUID(), url: creativeUrl, type: "image", name: "Primary" }]
            : [],
        });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-8">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <h1 className="text-4xl font-bold tracking-tight mb-2">New Campaign</h1>
      <p className="text-slate-400 mb-10">
        Fill these five sections and AdFlow launches across every channel you pick.
      </p>

      <div className="space-y-6">
        {/* 1. Product */}
        <section className="glass p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold mb-4">
            <Search className="w-5 h-5 text-blue-300" /> Product & Website
          </h2>
          <div className="space-y-4">
            <div>
              <label className="label">Website URL</label>
              <input
                className="input"
                placeholder="https://myproduct.com"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Product Name</label>
              <input className="input" value={productName} onChange={(e) => setProductName(e.target.value)} />
            </div>
            <div>
              <label className="label">Short Description</label>
              <textarea
                className="input min-h-[80px]"
                placeholder="What it is, who it's for, the key value prop."
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* 2. Channels */}
        <section className="glass p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold mb-4">
            <Sparkles className="w-5 h-5 text-blue-300" /> Channels to Launch
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => togglePlatform(p.id)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  platforms.includes(p.id)
                    ? "bg-blue-500/15 border-blue-400/50"
                    : "bg-white/5 border-white/10 hover:border-white/20"
                }`}
              >
                <div className="font-bold mb-0.5">{p.label}</div>
                <div className="text-xs text-slate-400">{p.desc}</div>
              </button>
            ))}
          </div>
        </section>

        {/* 3. Creatives */}
        <section className="glass p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold mb-4">
            <Upload className="w-5 h-5 text-blue-300" /> Creative
          </h2>
          <div>
            <label className="label">Hosted image / video URL</label>
            <input
              className="input"
              placeholder="https://cdn.example.com/hero.jpg"
              value={creativeUrl}
              onChange={(e) => setCreativeUrl(e.target.value)}
            />
            <p className="text-xs text-slate-500 mt-2">
              For production, swap this for a Vercel Blob upload flow.
            </p>
          </div>
        </section>

        {/* 4. Audience */}
        <section className="glass p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold mb-4">
            <Target className="w-5 h-5 text-blue-300" /> Audience
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Age Min</label>
              <input
                type="number"
                min={13}
                max={80}
                className="input"
                value={ageMin}
                onChange={(e) => setAgeMin(+e.target.value)}
              />
            </div>
            <div>
              <label className="label">Age Max</label>
              <input
                type="number"
                min={13}
                max={80}
                className="input"
                value={ageMax}
                onChange={(e) => setAgeMax(+e.target.value)}
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="label">Gender</label>
            <div className="flex gap-2">
              {(["all", "male", "female"] as Gender[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`pill ${gender === g ? "active" : ""}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <label className="label">Countries</label>
            <div className="flex flex-wrap gap-2">
              {POPULAR_COUNTRIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleLocation(c)}
                  className={`pill ${locations.includes(c) ? "active" : ""}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <label className="label">Interests / Keywords</label>
            <div className="flex gap-2">
              <input
                className="input"
                placeholder="e.g., running shoes"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addInterest();
                  }
                }}
              />
              <button type="button" onClick={addInterest} className="btn-primary">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {interests.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {interests.map((t, i) => (
                  <span key={i} className="pill active inline-flex items-center gap-1">
                    {t}
                    <button type="button" onClick={() => setInterests(interests.filter((x) => x !== t))}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 5. Budget & Duration */}
        <section className="glass p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold mb-4">
            <DollarSign className="w-5 h-5 text-blue-300" /> Budget & Duration
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Daily Budget (USD)</label>
              <input
                type="number"
                min={1}
                className="input"
                value={dailyBudgetUsd}
                onChange={(e) => setDailyBudgetUsd(+e.target.value)}
              />
            </div>
            <div>
              <label className="label">Duration (days)</label>
              <input
                type="number"
                min={1}
                max={365}
                className="input"
                value={durationDays}
                onChange={(e) => setDurationDays(+e.target.value)}
              />
            </div>
            <div className="col-span-2">
              <label className="label">Start Date</label>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <input
                  type="date"
                  className="input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div className="mt-4 p-4 bg-blue-500/10 border border-blue-400/30 rounded-lg">
            <div className="text-xs uppercase tracking-widest text-blue-300 mb-1">Total Budget</div>
            <div className="text-2xl font-bold">${(dailyBudgetUsd * durationDays).toLocaleString()}</div>
          </div>
        </section>

        <button onClick={submit} disabled={pending} className="btn-primary w-full py-4 text-base">
          {pending ? "Launching…" : "Launch Campaign"}
        </button>
      </div>
    </main>
  );
}
