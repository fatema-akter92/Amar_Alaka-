import { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle,
  ClipboardList,
  Info,
  Sliders,
  Users,
  Wallet,
} from 'lucide-react';
import { actionPlannerApi, simulateApi } from '../api';
import type { ActionPlanResult, CleanupAction, Lang, SimulationResult } from '../types';

interface SimulatorAndPlannerProps {
  lang: Lang;
  areaSlug: string;
  cleanups: CleanupAction[];
  onJoinCleanup: (id: number) => Promise<void>;
}

export function SimulatorAndPlanner({
  lang,
  areaSlug,
  cleanups,
  onJoinCleanup,
}: SimulatorAndPlannerProps) {
  const [rainDelta, setRainDelta] = useState(30);
  const [drainageImp, setDrainageImp] = useState(25);
  const [responseLevel, setResponseLevel] = useState<'low' | 'medium' | 'high'>('medium');
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);

  const [budget, setBudget] = useState(4.0);
  const [volunteers, setVolunteers] = useState(5);
  const [plannerTab, setPlannerTab] = useState<'civic' | 'community'>('civic');
  const [planResult, setPlanResult] = useState<ActionPlanResult | null>(null);
  const [joiningId, setJoiningId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    simulateApi(areaSlug, rainDelta, drainageImp, responseLevel)
      .then((res) => {
        if (active) setSimResult(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [areaSlug, rainDelta, drainageImp, responseLevel]);

  useEffect(() => {
    let active = true;
    actionPlannerApi(areaSlug, budget, volunteers)
      .then((res) => {
        if (active) setPlanResult(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [areaSlug, budget, volunteers]);

  const handleJoin = async (id: number) => {
    setJoiningId(id);
    try {
      await onJoinCleanup(id);
    } finally {
      setJoiningId(null);
    }
  };

  const affordableActions = planResult
    ? planResult.civic_actions.filter((a) => a.within_budget)
    : [];
  const totalRiskDrop = affordableActions.reduce((s, a) => s + a.risk_reduction_pts, 0);

  return (
    <div className="space-y-6">
      {/* Clear How-It-Works Guide */}
      <div className="rounded-2xl border border-cyan-200 bg-cyan-50/50 p-5 surface-card">
        <h3 className="text-base font-extrabold text-slate-900 mb-2">
          {lang === 'bn'
            ? 'সিমুলেটর ও ডুয়াল-মোড AI প্ল্যানার কীভাবে কাজ করে?'
            : 'How the Climate Simulator & Dual-Mode AI Planner Work'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-slate-700 muted-text">
          <div className="rounded-xl bg-white border border-slate-200 p-3.5 soft-panel">
            <strong className="text-[#0284C7]">১. ঝুঁকি পরীক্ষা (Simulator):</strong>{' '}
            {lang === 'bn'
              ? 'বৃষ্টি বাড়লে বা ড্রেন পরিষ্কার করলে এলাকার রিস্ক স্কোর কতটা বদলাবে তা স্লাইডার দিয়ে রিয়েল-টাইম পরীক্ষা করুন।'
              : 'Slide rainfall & drain cleanup assumptions to see how area risk shifts.'}
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-3.5 soft-panel">
            <strong className="text-[#0284C7]">২. প্রশাসন / বাজেট মোড:</strong>{' '}
            {lang === 'bn'
              ? 'ওয়ার্ড/সিটি কর্পোরেশনের বাজেট দিলে AI সবচেয়ে জরুরি কাজগুলো (যেমন খোলা ম্যানহোল ব্যারিকেড) অগ্রাধিকার অনুযায়ী সাজিয়ে দেয়।'
              : 'Set available budget (Lakh ৳) to auto-rank life-safety & drainage actions.'}
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-3.5 soft-panel">
            <strong className="text-[#0891B2]">৩. কমিউনিটি অ্যাকশন মোড:</strong>{' '}
            {lang === 'bn'
              ? 'বাজেট ছাড়াই এলাকার মানুষ নিজেরা ড্রেন পরিষ্কার ও সতর্কতা কাজে ভলান্টিয়ার হিসেবে "যোগ দিন" বাটনে যুক্ত হতে পারে।'
              : 'Neighbors can join zero-cost local drain cleanup & warning drives.'}
          </div>
        </div>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Climate Scenario Simulator */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card">
        <div className="flex items-center gap-3 mb-4">
          <div className="rounded-xl bg-cyan-50 p-2.5 text-[#0891B2]">
            <Sliders className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {lang === 'bn'
                ? 'দুর্যোগ ও ঝুঁকি পরীক্ষা সিমুলেটর'
                : 'Climate Risk Scenario Simulator'}
            </h2>
            <p className="text-sm text-slate-600 muted-text">
              {lang === 'bn'
                ? 'বৃষ্টি বাড়লে বা ড্রেন পরিষ্কার করলে এলাকার ঝুঁকি কতটা কমবে/বাড়বে তা পরীক্ষা করুন'
                : 'Test how rainfall & drain cleanup change your area risk score'}
            </p>
          </div>
        </div>

        <div className="space-y-5 mt-4">
          <div>
            <div className="flex justify-between text-sm font-bold mb-1.5">
              <span>{lang === 'bn' ? 'বৃষ্টিপাতের পরিবর্তন' : 'Rainfall Change'}</span>
              <span className="text-[#0284C7]">
                {rainDelta >= 0 ? `+${rainDelta}%` : `${rainDelta}%`}
              </span>
            </div>
            <input
              type="range"
              min={-20}
              max={100}
              step={5}
              value={rainDelta}
              onChange={(e) => setRainDelta(Number(e.target.value))}
              className="w-full accent-[#0284C7] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm font-bold mb-1.5">
              <span>
                {lang === 'bn'
                  ? 'ময়লার স্তূপ / ড্রেন পরিষ্কারের মাত্রা'
                  : 'Drainage & Garbage Clearance'}
              </span>
              <span className="text-[#0891B2]">{drainageImp}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={drainageImp}
              onChange={(e) => setDrainageImp(Number(e.target.value))}
              className="w-full accent-[#0891B2] cursor-pointer"
            />
          </div>

          <div>
            <span className="block text-sm font-bold mb-2">
              {lang === 'bn' ? 'জরুরি সাড়া দেওয়ার সক্ষমতা' : 'Response Resource Level'}
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {(['low', 'medium', 'high'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setResponseLevel(lvl)}
                  className={`rounded-xl border py-2.5 text-sm font-bold capitalize transition cursor-pointer ${
                    responseLevel === lvl
                      ? 'border-[#0284C7] bg-[#0284C7] text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {simResult && (
          <div className="mt-5 space-y-3">
            <div className="grid grid-cols-2 gap-3.5">
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 soft-panel">
                <div className="text-sm font-bold text-slate-600 muted-text">
                  {lang === 'bn' ? 'বর্তমান ঝুঁকি (Baseline)' : 'Baseline Score'}
                </div>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-3xl font-black text-slate-900">
                    {simResult.baseline.score}
                  </span>
                  <span className="text-sm font-bold uppercase text-slate-500">
                    / 100 ({simResult.baseline.level})
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-cyan-200 bg-cyan-50/70 p-4">
                <div className="text-sm font-bold text-cyan-900">
                  {lang === 'bn' ? 'পরিবর্তিত ঝুঁকি (Simulated)' : 'Simulated Score'}
                </div>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-3xl font-black text-[#0284C7]">
                    {simResult.simulated.score}
                  </span>
                  <span
                    className={`text-sm font-extrabold ${
                      simResult.simulated.delta <= 0 ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    ({simResult.simulated.delta > 0 ? `+${simResult.simulated.delta}` : simResult.simulated.delta})
                  </span>
                </div>
                {simResult.simulated.rain_12h_mm !== undefined && (
                  <div className="mt-1.5 text-xs font-bold text-cyan-900">
                    🌧️ {simResult.simulated.rain_12h_mm} mm • 💧 Drain: {simResult.simulated.drainage_score}/100
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-600 soft-panel">
              <Info className="h-4 w-4 shrink-0 text-[#0284C7] mt-0.5" />
              <span>
                {lang === 'bn' ? simResult.disclaimer_bn : simResult.disclaimer_en}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Dual-Mode AI Action Planner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card">
        <div className="flex items-center gap-3 mb-4">
          <div className="rounded-xl bg-sky-50 p-2.5 text-[#0284C7]">
            <ClipboardList className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {lang === 'bn' ? 'ডুয়াল-মোড AI অ্যাকশন প্ল্যানার' : 'Dual-Mode AI Action Planner'}
            </h2>
            <p className="text-sm text-slate-600 muted-text">
              {lang === 'bn'
                ? 'বাজেট ও ভলান্টিয়ার অনুযায়ী কোন জরুরি কাজ আগে করবেন তার তালিকা'
                : 'Cost-benefit priority list for authorities & neighbors'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5 my-4">
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 soft-panel">
            <div className="flex items-center justify-between text-sm font-bold mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <Wallet className="h-4 w-4 text-[#0284C7]" />
                {lang === 'bn' ? 'বাজেট (লক্ষ ৳)' : 'Budget (Lakh ৳)'}
              </span>
              <span className="text-[#0284C7]">৳{budget}L</span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              step={0.5}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full accent-[#0284C7] cursor-pointer"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 soft-panel">
            <div className="flex items-center justify-between text-sm font-bold mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[#0891B2]" />
                {lang === 'bn' ? 'ভলান্টিয়ার' : 'Volunteers'}
              </span>
              <span className="text-[#0891B2]">{volunteers}</span>
            </div>
            <input
              type="range"
              min={1}
              max={15}
              step={1}
              value={volunteers}
              onChange={(e) => setVolunteers(Number(e.target.value))}
              className="w-full accent-[#0891B2] cursor-pointer"
            />
          </div>
        </div>

        <div className="flex gap-2.5 mb-4">
          <button
            onClick={() => setPlannerTab('civic')}
            className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition cursor-pointer ${
              plannerTab === 'civic'
                ? 'bg-[#0284C7] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {lang === 'bn' ? 'প্রশাসন / বাজেট অগ্রাধিকার' : 'Civic Budget Priority'}
          </button>
          <button
            onClick={() => setPlannerTab('community')}
            className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition cursor-pointer ${
              plannerTab === 'community'
                ? 'bg-[#0891B2] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {lang === 'bn' ? 'কমিউনিটি ও ক্লিনআপ অ্যাকশন' : 'Community Micro-Actions'}
          </button>
        </div>

        {plannerTab === 'civic' && planResult && (
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs font-bold text-emerald-900">
              <span>
                ✅ {affordableActions.length}{' '}
                {lang === 'bn' ? 'টি কাজ বর্তমান বাজেটে সম্ভব' : 'actions within budget'}
              </span>
              <span>
                📉 {lang === 'bn' ? 'সম্ভাব্য ঝুঁকি কমবে:' : 'Potential Risk Drop:'} -{totalRiskDrop} pts
              </span>
            </div>
            {planResult.civic_actions.map((act) => (
              <div
                key={act.id}
                className={`rounded-xl border p-3.5 ${
                  act.within_budget
                    ? 'border-cyan-200 bg-cyan-50/40'
                    : 'border-slate-200 bg-slate-50 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold tracking-wide text-[#0284C7]">
                    #{act.priority} • {act.tag}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      act.within_budget
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    ৳{act.cost_lakh}L • -{act.risk_reduction_pts} risk
                  </span>
                </div>
                <h4 className="mt-1.5 text-sm font-bold text-slate-900">
                  {lang === 'bn' ? act.title_bn : act.title_en}
                </h4>
                <p className="text-xs text-slate-600 muted-text mt-0.5">
                  {lang === 'bn' ? act.reason_bn : act.reason_en}
                </p>
              </div>
            ))}
          </div>
        )}

        {plannerTab === 'community' && (
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {cleanups.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-cyan-200 bg-cyan-50/40 p-3.5 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-bold text-[#0891B2] flex items-center gap-1">
                    <Activity className="h-3.5 w-3.5" />
                    <span>{c.scheduled_time}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mt-1">
                    {lang === 'bn' ? c.title_bn : c.title_en}
                  </h4>
                  <p className="text-xs text-slate-600 muted-text mt-0.5">
                    👥 {c.joined_volunteers}/{c.needed_volunteers}{' '}
                    {lang === 'bn' ? 'জন ভলান্টিয়ার যুক্ত হয়েছেন' : 'volunteers joined'}
                  </p>
                </div>
                <button
                  disabled={joiningId === c.id || c.is_completed}
                  onClick={() => handleJoin(c.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    c.is_completed
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-[#0891B2] text-white hover:bg-[#0E7490]'
                  }`}
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>
                    {c.is_completed
                      ? lang === 'bn'
                        ? 'টিম পূর্ণ'
                        : 'Team Full'
                      : lang === 'bn'
                        ? 'যোগ দিন'
                        : 'Join Cleanup'}
                  </span>
                </button>
              </div>
            ))}

            {planResult?.community_actions.map((ca) => (
              <div
                key={ca.id}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 soft-panel"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">
                    {lang === 'bn' ? ca.title_bn : ca.title_en}
                  </span>
                  <span className="text-xs font-bold text-[#0284C7]">
                    {ca.volunteers_needed} {lang === 'bn' ? 'জন' : 'vol.'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 muted-text mt-1">
                  {lang === 'bn' ? ca.impact_bn : ca.impact_en}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
    </div>
  );
}
