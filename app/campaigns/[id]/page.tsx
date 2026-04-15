import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, XCircle, AlertCircle } from "lucide-react";
import { getCampaign } from "@/lib/store";
import type { PlatformLaunchResult } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const campaign = getCampaign(id);
  if (!campaign) notFound();

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <Link href="/campaigns" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-8">
        <ArrowLeft className="w-4 h-4" /> All campaigns
      </Link>

      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight">{campaign.productName}</h1>
        <p className="text-slate-400 mt-1">{campaign.websiteUrl}</p>
        <span className="inline-block mt-3 text-xs px-3 py-1 rounded-full border border-blue-400/40 bg-blue-500/15 text-blue-200">
          {campaign.status}
        </span>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Stat label="Daily Budget" value={`$${campaign.dailyBudgetUsd}`} />
        <Stat label="Total Budget" value={`$${campaign.totalBudgetUsd.toLocaleString()}`} />
        <Stat label="Duration" value={`${campaign.durationDays} days`} />
      </div>

      <section className="glass p-6 mb-6">
        <h2 className="text-lg font-bold mb-4">Channel Status</h2>
        <div className="space-y-3">
          {campaign.platforms.map((p) => {
            const result = campaign.launchResults?.[p];
            return <ChannelRow key={p} name={p} result={result} />;
          })}
        </div>
      </section>

      <section className="glass p-6 mb-6">
        <h2 className="text-lg font-bold mb-4">Audience</h2>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <Row k="Age" v={`${campaign.audience.ageMin} – ${campaign.audience.ageMax}`} />
          <Row k="Gender" v={campaign.audience.gender} />
          <Row k="Countries" v={campaign.audience.locations.join(", ")} />
          <Row k="Interests" v={campaign.audience.interests.join(", ")} />
        </dl>
      </section>

      <section className="glass p-6">
        <h2 className="text-lg font-bold mb-4">Product Description</h2>
        <p className="text-sm text-slate-300 leading-relaxed">{campaign.productDescription}</p>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass p-5">
      <div className="text-xs uppercase tracking-widest text-slate-400 mb-1">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-widest text-slate-500">{k}</dt>
      <dd className="font-medium text-slate-100 mt-0.5">{v}</dd>
    </div>
  );
}

function ChannelRow({ name, result }: { name: string; result?: PlatformLaunchResult }) {
  const status = result?.status ?? "pending";
  const icon =
    status === "launched" ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> :
    status === "failed" ? <XCircle className="w-5 h-5 text-red-400" /> :
    status === "pending" ? <AlertCircle className="w-5 h-5 text-amber-400" /> :
    <Clock className="w-5 h-5 text-slate-400" />;

  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
      {icon}
      <div className="flex-1">
        <div className="font-semibold capitalize">{name}</div>
        <div className="text-xs text-slate-400 mt-0.5">
          {result?.externalCampaignId && <span>ID: {result.externalCampaignId}</span>}
          {result?.error && <span className="text-red-300">{result.error}</span>}
          {!result && <span>Queued</span>}
        </div>
      </div>
    </div>
  );
}
