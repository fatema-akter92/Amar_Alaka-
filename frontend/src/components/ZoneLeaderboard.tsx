import { Award, MapPin, TrendingUp } from 'lucide-react';
import type { Area, Lang } from '../types';

interface Props {
  lang: Lang;
  areas: Area[];
  onSelectArea: (slug: string) => void;
}

const ZONE_BN: Record<string, string> = {
  Dhaka: 'ঢাকা বিভাগ',
  'Sylhet Division': 'সিলেট ও সুনামগঞ্জ',
  'Noakhali & Feni': 'নোয়াখালী ও ফেনী',
  'Chattogram & Cumilla': 'চট্টগ্রাম ও কুমিল্লা',
  'Northern & Coastal': 'উত্তরাঞ্চল ও উপকূল',
};

export function ZoneLeaderboard({ lang, areas, onSelectArea }: Props) {
  const zoneStats = Array.from(new Set(areas.map((a) => a.parent_zone))).map((zone) => {
    const list = areas.filter((a) => a.parent_zone === zone);
    const avgDrainage = Math.round(
      list.reduce((sum, a) => sum + a.drainage_score, 0) / Math.max(1, list.length)
    );
    const totalReports = list.reduce((sum, a) => sum + a.active_report_count, 0);
    const resilienceScore = Math.max(25, Math.min(96, Math.round(avgDrainage * 0.75 + 25 - totalReports * 0.8)));
    return {
      zone,
      subAreaCount: list.length,
      avgDrainage,
      totalReports,
      resilienceScore,
      firstSlug: list[0]?.slug || 'mirpur-10',
    };
  }).sort((a, b) => b.resilienceScore - a.resilienceScore);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-50 p-2.5 text-[#0891B2]">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {lang === 'bn'
                ? 'ঢাকা জোন রেজিলিয়েন্স লিডারবোর্ড'
                : 'Dhaka Zone Resilience Leaderboard'}
            </h2>
            <p className="text-sm text-slate-600 muted-text">
              {lang === 'bn'
                ? 'ড্রেনেজ সক্ষমতা ও সক্রিয় হ্যাজার্ড রিপোর্টের ভিত্তিতে ঢাকার জোনগুলোর তুলনামূলক স্কোর'
                : 'Comparing Dhaka zones by drainage capacity and active hazard density'}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#0284C7] border border-sky-200">
          <TrendingUp className="h-3.5 w-3.5" />
          <span>{zoneStats.length} Zones Tracked</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {zoneStats.map((z, idx) => (
          <div
            key={z.zone}
            onClick={() => onSelectArea(z.firstSlug)}
            className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 soft-panel hover:border-[#0284C7] transition cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0284C7] text-xs font-extrabold text-white">
                  #{idx + 1}
                </span>
                <span className="text-base font-extrabold text-slate-900">
                  {lang === 'bn' ? ZONE_BN[z.zone] || z.zone : z.zone}
                </span>
              </div>
              <span className="text-base font-black text-[#0891B2]">{z.resilienceScore}/100</span>
            </div>

            <div className="mt-2.5 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-[#0891B2]"
                style={{ width: `${z.resilienceScore}%` }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-xs font-semibold text-slate-600 muted-text">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#0284C7]" />
                {z.subAreaCount} {lang === 'bn' ? 'টি সাব-এলাকা' : 'sub-areas'}
              </span>
              <span>Drainage: {z.avgDrainage}%</span>
              <span>{z.totalReports} {lang === 'bn' ? 'রিপোর্ট' : 'hazards'}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
