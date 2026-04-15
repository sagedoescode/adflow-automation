import Link from "next/link";
import { ArrowRight, Search, Zap, Target, DollarSign, Calendar, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <nav className="flex items-center justify-between mb-24">
        <div className="flex items-center gap-2 font-bold text-xl">
          <Zap className="w-5 h-5 text-blue-400" />
          AdFlow
        </div>
        <Link href="/campaigns" className="text-sm text-slate-300 hover:text-white">
          My Campaigns →
        </Link>
      </nav>

      <section className="text-center space-y-6 mb-24">
        <div className="inline-flex items-center gap-2 pill">
          <Sparkles className="w-3.5 h-3.5" />
          Launch across 4 channels in one form
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400">
          Your ad campaigns,
          <br />
          on autopilot.
        </h1>
        <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Give us your website, creatives, audience, budget, and runtime. AdFlow launches coordinated SEO, Meta, Google, and YouTube campaigns — and manages them for you.
        </p>
        <div className="pt-4">
          <Link href="/campaigns/new" className="btn-primary text-base">
            Launch a campaign <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-24">
        {[
          { icon: Search, title: "SEO", desc: "Keyword discovery, on-page recommendations, Search Console wiring, sitemap submission." },
          { icon: Target, title: "Meta Ads", desc: "Facebook + Instagram ads with automatic placement, audience targeting, and creative rotation." },
          { icon: Zap, title: "Google Ads", desc: "Search, Display, and Performance Max campaigns with AI-generated ad copy." },
          { icon: Sparkles, title: "YouTube Ads", desc: "Video in-stream, bumper, and discovery placements tied to your audience targeting." },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="glass p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-500/20 text-blue-300 rounded-lg">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold">{title}</h3>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>

      <section className="glass p-8 md:p-12">
        <h2 className="text-2xl md:text-3xl font-bold mb-8">Five inputs. Full launch.</h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {[
            { icon: Search, label: "Website URL" },
            { icon: Sparkles, label: "Creatives" },
            { icon: Target, label: "Audience" },
            { icon: DollarSign, label: "Budget" },
            { icon: Calendar, label: "Duration" },
          ].map(({ icon: Icon, label }, i) => (
            <div key={label} className="text-center">
              <div className="w-12 h-12 rounded-full bg-blue-500/20 border border-blue-400/30 flex items-center justify-center mx-auto mb-3">
                <Icon className="w-5 h-5 text-blue-300" />
              </div>
              <div className="text-xs uppercase tracking-widest text-slate-500 mb-1">Step {i + 1}</div>
              <div className="font-semibold">{label}</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
