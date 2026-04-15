import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { listCampaigns } from "@/lib/store";

export const dynamic = "force-dynamic";

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-slate-500/20 text-slate-300 border-slate-500/40",
  launching: "bg-blue-500/20 text-blue-200 border-blue-400/40",
  running: "bg-emerald-500/20 text-emerald-200 border-emerald-400/40",
  paused: "bg-amber-500/20 text-amber-200 border-amber-400/40",
  completed: "bg-purple-500/20 text-purple-200 border-purple-400/40",
  failed: "bg-red-500/20 text-red-200 border-red-400/40",
};

export default function CampaignsPage() {
  const campaigns = listCampaigns();

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-8">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Campaigns</h1>
          <p className="text-slate-400 mt-1">Everything you've launched with AdFlow.</p>
        </div>
        <Link href="/campaigns/new" className="btn-primary">
          <Plus className="w-4 h-4" /> New Campaign
        </Link>
      </div>

      {campaigns.length === 0 ? (
        <div className="glass p-12 text-center">
          <p className="text-slate-300 mb-6">No campaigns yet.</p>
          <Link href="/campaigns/new" className="btn-primary">
            Launch your first campaign
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {campaigns.map((c) => (
            <Link
              key={c.id}
              href={`/campaigns/${c.id}`}
              className="glass p-6 flex items-center justify-between hover:border-blue-400/40 transition-colors"
            >
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-lg font-bold">{c.productName}</h2>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLORS[c.status]}`}
                  >
                    {c.status}
                  </span>
                </div>
                <p className="text-sm text-slate-400">{c.websiteUrl}</p>
                <div className="flex gap-2 mt-2 text-xs text-slate-500">
                  <span>${c.totalBudgetUsd.toLocaleString()} · {c.durationDays}d</span>
                  <span>·</span>
                  <span>{c.platforms.join(", ")}</span>
                </div>
              </div>
              <div className="text-sm text-slate-400">
                {new Date(c.createdAt).toLocaleDateString()}
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
