import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Droplets,
  HeartHandshake,
  Lock,
  Plus,
  Send,
  Truck,
  Users,
} from 'lucide-react';
import { advanceMissionApi, createMissionApi, dispatchReportApi } from '../api';
import type { AuthUser, HazardReport, Lang, LocalityMission } from '../types';

interface Props {
  lang: Lang;
  areaSlug: string;
  user: AuthUser | null;
  reports: HazardReport[];
  missions: LocalityMission[];
  onUpdated: () => Promise<void>;
  onOpenAuth: () => void;
}

const AGENCY_LABELS: Record<
  LocalityMission['agency'],
  { label: string; color: string }
> = {
  unicef: { label: 'UNICEF WASH', color: 'bg-sky-100 text-sky-900 border-sky-300' },
  city_corp: { label: 'City Corp / Union', color: 'bg-teal-100 text-teal-900 border-teal-300' },
  wasa: { label: 'WASA Drainage', color: 'bg-blue-100 text-blue-900 border-blue-300' },
  red_crescent: { label: 'Red Crescent / NGO', color: 'bg-rose-100 text-rose-900 border-rose-300' },
};

export function AuthorityCommandPanel({
  lang,
  areaSlug,
  user,
  reports,
  missions,
  onUpdated,
  onOpenAuth,
}: Props) {
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'dispatched' | 'resolved'>('all');

  const [showNewMission, setShowNewMission] = useState(false);
  const [agency, setAgency] = useState<LocalityMission['agency']>('unicef');
  const [missionType, setMissionType] = useState<LocalityMission['mission_type']>('safe_water');
  const [missionTitle, setMissionTitle] = useState('');
  const [beneficiaries, setBeneficiaries] = useState(400);
  const [missionBusy, setMissionBusy] = useState(false);

  const isAuthority = user?.role === 'authority';

  const handleDispatch = async (
    reportId: number,
    status: 'dispatched' | 'resolved'
  ) => {
    setBusyId(reportId);
    try {
      await dispatchReportApi(reportId, status, notes[reportId] || '');
      await onUpdated();
    } finally {
      setBusyId(null);
    }
  };

  const handleAdvanceMission = async (missionId: number) => {
    setBusyId(missionId);
    try {
      await advanceMissionApi(missionId);
      await onUpdated();
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!missionTitle.trim()) return;
    setMissionBusy(true);
    try {
      await createMissionApi({
        area_slug: areaSlug,
        agency,
        mission_type: missionType,
        title_en: missionTitle,
        title_bn: missionTitle,
        target_beneficiaries: beneficiaries,
      });
      setMissionTitle('');
      setShowNewMission(false);
      await onUpdated();
    } finally {
      setMissionBusy(false);
    }
  };

  const totalBeneficiaries = missions.reduce((sum, m) => sum + m.target_beneficiaries, 0);

  const statusBadge = (authStatus: HazardReport['authority_status']) => {
    if (authStatus === 'resolved') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    if (authStatus === 'dispatched') return 'bg-cyan-50 text-cyan-800 border-cyan-200';
    return 'bg-amber-50 text-amber-800 border-amber-200';
  };

  const statusLabel = (authStatus: HazardReport['authority_status']) => {
    if (authStatus === 'resolved') return lang === 'bn' ? 'সমাধান সম্পন্ন' : 'Officially Resolved';
    if (authStatus === 'dispatched') return lang === 'bn' ? 'টিম পাঠানো হয়েছে' : 'Team Dispatched';
    return lang === 'bn' ? 'পদক্ষেপের অপেক্ষায়' : 'Pending Review';
  };

  const dispatchedCount = reports.filter((r) => r.authority_status === 'dispatched').length;
  const resolvedCount = reports.filter((r) => r.authority_status === 'resolved').length;
  const filteredReports =
    statusFilter === 'all'
      ? reports
      : reports.filter((r) => r.authority_status === statusFilter);

  return (
    <div className="space-y-6">
      {/* Authority Accountability Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs surface-card">
          <div className="text-xs font-bold uppercase text-slate-500 muted-text">
            {lang === 'bn' ? 'এলাকার মোট অভিযোগ' : 'Total Area Reports'}
          </div>
          <div className="mt-1 text-2xl font-black text-slate-900">{reports.length}</div>
        </div>
        <div className="rounded-2xl border border-cyan-200 bg-cyan-50/50 p-4 shadow-xs surface-card">
          <div className="text-xs font-bold uppercase text-cyan-800">
            {lang === 'bn' ? 'টিম পাঠানো হয়েছে' : 'Teams Dispatched'}
          </div>
          <div className="mt-1 text-2xl font-black text-[#0891B2]">{dispatchedCount}</div>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-xs surface-card">
          <div className="text-xs font-bold uppercase text-emerald-800">
            {lang === 'bn' ? 'সমাধান সম্পন্ন' : 'Officially Resolved'}
          </div>
          <div className="mt-1 text-2xl font-black text-emerald-700">{resolvedCount}</div>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4 shadow-xs surface-card">
          <div className="text-xs font-bold uppercase text-sky-800">
            {lang === 'bn' ? 'UNICEF / সিটি কর্পোরেশন মিশন' : 'Joint Missions'}
          </div>
          <div className="mt-1 text-2xl font-black text-[#0284C7]">{missions.length}</div>
        </div>
      </section>

      {/* Joint City Corporation & UNICEF WASH / Locality Missions */}
      <section className="rounded-2xl border border-sky-200 bg-white p-6 shadow-sm surface-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0891B2] p-2.5 text-white">
              <HeartHandshake className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {lang === 'bn'
                  ? 'সিটি কর্পোরেশন ও UNICEF সমন্বিত লোকালিটি মিশন'
                  : 'City Corporation & UNICEF Locality Missions'}
              </h2>
              <p className="text-sm text-slate-600 muted-text">
                {lang === 'bn'
                  ? 'বিশুদ্ধ পানি, শিশু ও স্কুল সুরক্ষা, ডেঙ্গু ফগিং এবং ড্রেন পরিষ্কার কার্যক্রম'
                  : 'Coordinated Safe Water (WASH), Dengue Fogging, School Safety & Relief Drives'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-extrabold text-sky-900 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[#0284C7]" />
              <span>
                {totalBeneficiaries}{' '}
                {lang === 'bn' ? 'জন শিশু ও পরিবার উপকৃত' : 'Children & Families Reached'}
              </span>
            </div>

            {isAuthority && (
              <button
                onClick={() => setShowNewMission((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0E7490] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{lang === 'bn' ? 'নতুন মিশন চালু করুন' : 'Launch Mission'}</span>
              </button>
            )}
          </div>
        </div>

        {showNewMission && isAuthority && (
          <form
            onSubmit={handleCreateMission}
            className="mb-5 rounded-xl border border-cyan-200 bg-cyan-50/40 p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
          >
            <select
              value={agency}
              onChange={(e) => setAgency(e.target.value as LocalityMission['agency'])}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold"
            >
              <option value="unicef">UNICEF WASH</option>
              <option value="city_corp">City Corporation / Union</option>
              <option value="wasa">WASA Drainage</option>
              <option value="red_crescent">Red Crescent / NGO</option>
            </select>

            <select
              value={missionType}
              onChange={(e) =>
                setMissionType(e.target.value as LocalityMission['mission_type'])
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold"
            >
              <option value="safe_water">💧 Safe Drinking Water</option>
              <option value="dengue_fogging">🦟 Dengue Fogging</option>
              <option value="school_wash">🏫 School Child WASH</option>
              <option value="drain_desilting">🌊 Drain Desilting</option>
              <option value="medical_kit">🩺 ORS & Medical Kit</option>
            </select>

            <input
              type="text"
              required
              value={missionTitle}
              onChange={(e) => setMissionTitle(e.target.value)}
              placeholder={lang === 'bn' ? 'মিশনের শিরোনাম লিখুন...' : 'Mission title...'}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            />

            <div className="flex gap-2">
              <input
                type="number"
                min={50}
                value={beneficiaries}
                onChange={(e) => setBeneficiaries(Number(e.target.value))}
                className="w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm font-semibold"
              />
              <button
                type="submit"
                disabled={missionBusy}
                className="flex-1 rounded-lg bg-[#0284C7] px-3 py-2 text-xs font-bold text-white hover:bg-[#0369A1] cursor-pointer"
              >
                {missionBusy ? '...' : lang === 'bn' ? 'শুরু করুন' : 'Create'}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {missions.map((m) => {
            const agencyMeta = AGENCY_LABELS[m.agency] || AGENCY_LABELS.city_corp;
            return (
              <div
                key={m.id}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 soft-panel flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${agencyMeta.color}`}
                    >
                      {agencyMeta.label}
                    </span>
                    <span className="text-xs font-bold text-slate-600 muted-text">
                      <Droplets className="inline h-3.5 w-3.5 text-[#0891B2] mr-1" />
                      {m.target_beneficiaries} {lang === 'bn' ? 'জন' : 'people'}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-slate-900">
                    {lang === 'bn' ? m.title_bn : m.title_en}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Lead: {m.lead_officer}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-bold mb-1">
                    <span className="text-slate-600 muted-text">
                      {m.status === 'completed'
                        ? lang === 'bn'
                          ? '✅ মিশন সম্পন্ন'
                          : '✅ Completed'
                        : lang === 'bn'
                          ? 'অগ্রগতি'
                          : 'Progress'}
                    </span>
                    <span className="text-[#0284C7]">{m.progress_pct}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        m.status === 'completed'
                          ? 'bg-emerald-600'
                          : 'bg-gradient-to-r from-[#0284C7] to-[#0891B2]'
                      }`}
                      style={{ width: `${m.progress_pct}%` }}
                    />
                  </div>

                  {isAuthority && m.status !== 'completed' && (
                    <button
                      disabled={busyId === m.id}
                      onClick={() => handleAdvanceMission(m.id)}
                      className="mt-3 w-full rounded-lg border border-cyan-300 bg-cyan-50 py-1.5 text-xs font-bold text-cyan-900 hover:bg-cyan-100 cursor-pointer"
                    >
                      {lang === 'bn' ? 'অগ্রগতি +২৫% আপডেট করুন' : 'Advance Progress (+25%)'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Citizen Hazard Dispatch Queue */}
      <section className="rounded-2xl border border-cyan-200 bg-white p-6 shadow-sm surface-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0891B2] p-2.5 text-white">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {lang === 'bn'
                  ? 'ইউনিয়ন পরিষদ / ওয়ার্ড কর্তৃপক্ষ অ্যাকশন প্যানেল'
                  : 'Union Parishad & Ward Authority Dispatch Queue'}
              </h2>
              <p className="text-sm text-slate-600 muted-text">
                {lang === 'bn'
                  ? 'নাগরিকদের রিপোর্ট দেখে কর্তৃপক্ষ সরাসরি রেসপন্স টিম পাঠানো ও সমাধানের আপডেট দিতে পারবে'
                  : 'Official triage queue where Ward Authorities dispatch response teams & update resolution status'}
              </p>
            </div>
          </div>

          {!isAuthority && (
            <button
              onClick={onOpenAuth}
              className="inline-flex items-center gap-2 rounded-xl border border-[#0284C7] bg-sky-50 px-4 py-2 text-sm font-bold text-[#0284C7] hover:bg-sky-100 transition cursor-pointer"
            >
              <Lock className="h-4 w-4" />
              <span>
                {lang === 'bn'
                  ? 'অ্যাকশন নিতে কর্তৃপক্ষ লগইন করুন'
                  : 'Login as Authority to Dispatch'}
              </span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {[
            { id: 'all', labelBn: `সব (${reports.length})`, labelEn: `All (${reports.length})` },
            { id: 'pending', labelBn: 'অপেক্ষমান (Pending)', labelEn: 'Pending' },
            { id: 'dispatched', labelBn: `টিম পাঠানো (${dispatchedCount})`, labelEn: `Dispatched (${dispatchedCount})` },
            { id: 'resolved', labelBn: `সমাধান সম্পন্ন (${resolvedCount})`, labelEn: `Resolved (${resolvedCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() =>
                setStatusFilter(tab.id as 'all' | 'pending' | 'dispatched' | 'resolved')
              }
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-[#0284C7] text-white border-[#0284C7]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {lang === 'bn' ? tab.labelBn : tab.labelEn}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReports.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 soft-panel flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wide text-[#0284C7]">
                    {r.category.replace('_', ' ')} • {r.severity.toUpperCase()}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusBadge(
                      r.authority_status
                    )}`}
                  >
                    {statusLabel(r.authority_status)}
                  </span>
                </div>

                <div className="mt-2.5 flex gap-3">
                  {r.photo_url && (
                    <img
                      src={r.photo_url}
                      alt={r.title_en}
                      className="h-20 w-24 shrink-0 rounded-lg object-cover border border-slate-200"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold text-slate-900">
                      {lang === 'bn' ? r.title_bn : r.title_en}
                    </h3>
                    <p className="text-sm text-slate-600 muted-text mt-0.5">
                      📍 {r.landmark}
                      {r.water_depth !== 'none' && (
                        <span className="ml-2 font-semibold text-blue-700">
                          • Water: {r.water_depth.toUpperCase()}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      👤 {r.reporter_name} • 👍 {r.still_there_count}
                    </p>
                  </div>
                </div>

                {r.authority_note && (
                  <div className="mt-2 rounded-lg border border-cyan-200 bg-cyan-50/70 px-3 py-2 text-xs font-semibold text-cyan-950">
                    🏛️ {lang === 'bn' ? 'কর্তৃপক্ষের নোট: ' : 'Official Note: '}
                    {r.authority_note}
                  </div>
                )}
              </div>

              {isAuthority && (
                <div className="space-y-2 border-t border-slate-200 pt-3">
                  <div className="flex items-center gap-2">
                    <Send className="h-4 w-4 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={notes[r.id] || ''}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [r.id]: e.target.value }))
                      }
                      placeholder={
                        lang === 'bn'
                          ? 'অফিশিয়াল নোট লিখুন (যেমন: পাম্প টিম পাঠানো হয়েছে)'
                          : 'Add official action note...'
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      disabled={busyId === r.id}
                      onClick={() => handleDispatch(r.id, 'dispatched')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0284C7] px-3 py-2 text-xs font-bold text-white hover:bg-[#0369A1] transition cursor-pointer"
                    >
                      <Truck className="h-3.5 w-3.5" />
                      <span>
                        {lang === 'bn' ? 'টিম পাঠান (Dispatch)' : 'Dispatch Team'}
                      </span>
                    </button>
                    <button
                      disabled={busyId === r.id}
                      onClick={() => handleDispatch(r.id, 'resolved')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        {lang === 'bn' ? 'সমাধান নিশ্চিত করুন' : 'Mark Resolved'}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
