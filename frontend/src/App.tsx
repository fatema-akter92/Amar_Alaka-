import { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckSquare,
  CloudRain,
  Construction,
  Droplets,
  ExternalLink,
  Gauge,
  Map as MapIcon,
  MessageSquare,
  PhoneCall,
  RefreshCw,
  ShieldAlert,
  Sliders,
  Thermometer,
  Trash2,
  WifiOff,
} from 'lucide-react';
import {
  clearAuth,
  fetchAreas,
  fetchDashboard,
  getStoredAuth,
  joinCleanupApi,
  saveAuth,
  voteReportApi,
} from './api';
import { buildInstantDashboard, INITIAL_AREAS } from './fallbackData';
import { AuthorityCommandPanel } from './components/AuthorityCommandPanel';
import { BanglaAssistantAndEvidence } from './components/BanglaAssistantAndEvidence';
import { CivicAuditAndRescueHub } from './components/CivicAuditAndRescueHub';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ReliefAndHealthHub } from './components/ReliefAndHealthHub';
import { AuthModal, ReportModal } from './components/ReportAndAuthModals';
import { RiskMap } from './components/RiskMap';
import { SimulatorAndPlanner } from './components/SimulatorAndPlanner';
import { ZoneLeaderboard } from './components/ZoneLeaderboard';
import type { Area, AuthUser, DashboardData, Lang } from './types';

export function App() {
  const [lang, setLang] = useState<Lang>('bn');
  const [highContrast, setHighContrast] = useState(false);
  const [offlineMode, setOfflineMode] = useState(!navigator.onLine);

  const [areas, setAreas] = useState<Area[]>(INITIAL_AREAS);
  const [selectedSlug, setSelectedSlug] = useState(
    () => localStorage.getItem('amar_alaka_selected_slug') || 'mirpur-10'
  );

  const handleSelectArea = useCallback(
    (slug: string) => {
      localStorage.setItem('amar_alaka_selected_slug', slug);
      setSelectedSlug(slug);
      setDashboard((prev) =>
        prev?.area.slug === slug ? prev : buildInstantDashboard(slug, areas)
      );
    },
    [areas]
  );
  const [dashboard, setDashboard] = useState<DashboardData>(() =>
    buildInstantDashboard(
      localStorage.getItem('amar_alaka_selected_slug') || 'mirpur-10',
      INITIAL_AREAS
    )
  );
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');

  const [user, setUser] = useState<AuthUser | null>(() => getStoredAuth().user);
  const [showAuth, setShowAuth] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<{
    title: string;
    landmark: string;
    photoUrl: string;
  } | null>(null);

  useEffect(() => {
    const onOnline = () => setOfflineMode(false);
    const onOffline = () => setOfflineMode(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const loadAreas = useCallback(async () => {
    try {
      const list = await fetchAreas();
      if (list.length > 0) {
        setAreas(list);
      }
      setError('');
    } catch {
      // Keep instant fallback areas visible while backend wakes up
    }
  }, []);

  const loadDashboard = useCallback(
    async (slug: string, forceOff: boolean) => {
      setSyncing(true);
      setError('');
      try {
        const data = await fetchDashboard(slug, forceOff);
        setDashboard(data);
      } catch {
        // Keep instant snapshot visible cleanly if backend is waking up
      } finally {
        setSyncing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadAreas();
  }, [loadAreas]);

  useEffect(() => {
    loadDashboard(selectedSlug, offlineMode);
  }, [selectedSlug, offlineMode, loadDashboard]);

  const handleVote = async (reportId: number, vote: 'still_there' | 'resolved') => {
    await voteReportApi(reportId, vote);
    await loadDashboard(selectedSlug, false);
    await loadAreas();
  };

  const handleJoinCleanup = async (cleanupId: number) => {
    await joinCleanupApi(cleanupId);
    await loadDashboard(selectedSlug, false);
  };

  const handleOpenReport = () => {
    if (!user) {
      setShowAuth(true);
      return;
    }
    setShowReport(true);
  };

  const riskBadgeClass = (level: string) => {
    if (level === 'high') return 'bg-red-50 text-red-700 border-red-200';
    if (level === 'medium') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  };

  const totalCityReports = areas.reduce((s, a) => s + a.active_report_count, 0);

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] ${
        highContrast ? 'high-contrast' : ''
      }`}
    >
      <Navbar
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'bn' ? 'en' : 'bn'))}
        highContrast={highContrast}
        onToggleContrast={() => setHighContrast((c) => !c)}
        offlineMode={offlineMode}
        onToggleOffline={() => setOfflineMode((o) => !o)}
        areas={areas}
        selectedSlug={selectedSlug}
        onSelectArea={handleSelectArea}
        user={user}
        onOpenAuth={() => setShowAuth(true)}
        onLogout={() => {
          clearAuth();
          setUser(null);
        }}
        onOpenReport={handleOpenReport}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 space-y-10">
        {submittedNotice && (
          <section className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {submittedNotice.photoUrl && (
                <img
                  src={submittedNotice.photoUrl}
                  alt={submittedNotice.title}
                  className="h-14 w-16 rounded-lg object-cover border border-emerald-200"
                />
              )}
              <div>
                <h3 className="text-base font-extrabold text-emerald-900">
                  {lang === 'bn'
                    ? '✅ আপনার অভিযোগটি সফলভাবে গৃহীত হয়েছে!'
                    : '✅ Your complaint has been received!'}
                </h3>
                <p className="text-sm text-emerald-800">
                  {submittedNotice.title} — 📍 {submittedNotice.landmark}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/map"
                className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800"
              >
                {lang === 'bn' ? 'ম্যাপে দেখুন' : 'View on Map'}
              </Link>
              <button
                onClick={() => setSubmittedNotice(null)}
                className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-emerald-800 cursor-pointer"
              >
                {lang === 'bn' ? 'বন্ধ করুন' : 'Dismiss'}
              </button>
            </div>
          </section>
        )}

        {(offlineMode || dashboard?.from_offline_cache) && (
          <section className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <WifiOff className="h-6 w-6 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-extrabold">
                    {lang === 'bn'
                      ? 'লো-ইন্টারনেট ইমার্জেন্সি মোড সক্রিয় (অফলাইন ক্যাশ)'
                      : 'Low-Internet Emergency Mode Active (Offline Cache)'}
                  </h3>
                  <p className="text-sm text-amber-900 mt-0.5">
                    {lang === 'bn'
                      ? 'সর্বশেষ সংরক্ষিত ঝুঁকি, আশ্রয়কেন্দ্র ও জরুরি চেকলিস্ট দেখানো হচ্ছে।'
                      : 'Showing last cached risk report & preparedness checklist.'}
                    {dashboard?.cached_at &&
                      ` (Saved: ${new Date(dashboard.cached_at).toLocaleString()})`}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 border border-amber-300">
                  <PhoneCall className="h-4 w-4 text-red-600" />
                  999
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 border border-amber-300">
                  🚒 16163
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 border border-amber-300">
                  💧 16162
                </span>
              </div>
            </div>
          </section>
        )}

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800 flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={() => loadDashboard(selectedSlug, offlineMode)}
              className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-sm font-bold border border-red-200 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" /> Retry
            </button>
          </div>
        )}

        {syncing && (
          <div className="flex items-center justify-end text-xs font-semibold text-[#0284C7] gap-1.5">
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            <span>{lang === 'bn' ? 'লাইভ ডেটা আপডেট হচ্ছে...' : 'Syncing live data...'}</span>
          </div>
        )}

        {dashboard && (
            <Routes>
              {/* PAGE 1: CITY-SCALE EXECUTIVE DASHBOARD */}
              <Route
                path="/"
                element={
                  <div className="space-y-10">
                    {/* City-Wide Live Telemetry Strip */}
                    <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs surface-card">
                        <div className="text-xs font-bold uppercase text-slate-500 muted-text">
                          {lang === 'bn' ? 'বাংলাদেশের আওতাভুক্ত এলাকা' : 'Tracked BD Areas'}
                        </div>
                        <div className="mt-1 text-2xl font-black text-[#0284C7]">
                          {areas.length} {lang === 'bn' ? 'টি হটস্পট' : 'Hotspots'}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs surface-card">
                        <div className="text-xs font-bold uppercase text-slate-500 muted-text">
                          {lang === 'bn' ? 'সারাদেশে সক্রিয় রিপোর্ট' : 'Nationwide Active Hazards'}
                        </div>
                        <div className="mt-1 text-2xl font-black text-[#0891B2]">
                          {totalCityReports} {lang === 'bn' ? 'টি রিপোর্ট' : 'Reports'}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs surface-card">
                        <div className="text-xs font-bold uppercase text-slate-500 muted-text">
                          {lang === 'bn' ? 'বর্তমান এলাকার আশ্রয়কেন্দ্র' : 'Area Safe Shelters'}
                        </div>
                        <div className="mt-1 text-2xl font-black text-teal-700">
                          {dashboard.shelters.length} {lang === 'bn' ? 'টি কেন্দ্র' : 'Centers'}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs surface-card">
                        <div className="text-xs font-bold uppercase text-slate-500 muted-text">
                          {lang === 'bn' ? 'সরাসরি গুগল ম্যাপ' : 'Google Maps Sync'}
                        </div>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            `${dashboard.area.name_en}, Bangladesh`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1.5 text-lg font-extrabold text-[#0284C7] hover:underline"
                        >
                          <span>{lang === 'bn' ? 'এলাকা দেখুন' : 'Open Area'}</span>
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>
                    </section>

                    {/* Area Hero + Weather + Composite Risk */}
                    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm surface-card">
                        <div className="flex flex-col">
                          {/* Wide Landscape Banner */}
                          <div className="relative h-60 sm:h-64 w-full">
                            <img
                              src={dashboard.area.image_url}
                              alt={dashboard.area.name_en}
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/25 to-transparent" />
                            <div className="absolute bottom-4 left-5 right-5 text-white flex flex-wrap items-end justify-between gap-2">
                              <div>
                                <span className="inline-block rounded-full bg-cyan-500/95 px-3 py-0.5 text-xs font-bold">
                                  {lang === 'bn'
                                    ? {
                                        Dhaka: 'ঢাকা বিভাগ',
                                        'Sylhet Division': 'সিলেট বিভাগ',
                                        'Noakhali & Feni': 'নোয়াখালী ও ফেনী',
                                        'Chattogram & Cumilla': 'চট্টগ্রাম ও কুমিল্লা',
                                        'Northern & Coastal': 'উত্তরাঞ্চল ও উপকূল',
                                      }[dashboard.area.parent_zone] || dashboard.area.parent_zone
                                    : dashboard.area.parent_zone}{' '}
                                  •{' '}
                                  {dashboard.area.zone_type === 'major'
                                    ? lang === 'bn'
                                      ? 'প্রধান এলাকা'
                                      : 'Major Hub'
                                    : lang === 'bn'
                                      ? 'স্থানীয় এলাকা'
                                      : 'Local Area'}
                                </span>
                                <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold leading-tight">
                                  {lang === 'bn' ? dashboard.area.name_bn : dashboard.area.name_en}
                                </h1>
                                <p className="text-sm text-slate-200 mt-0.5">
                                  {lang === 'bn' ? dashboard.area.name_en : dashboard.area.name_bn} •{' '}
                                  {lang === 'bn' ? 'উচ্চতা' : 'Elev'}: {dashboard.area.elevation_m}m
                                </p>
                              </div>
                              <span className="rounded-xl bg-slate-900/75 px-3 py-1.5 text-xs font-bold backdrop-blur-xs">
                                {dashboard.weather.is_live ? '🟢 Open-Meteo Live' : '🟡 Cached'}
                              </span>
                            </div>
                          </div>

                          <div className="p-6 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7]">
                                  {lang === 'bn' ? 'লাইভ আবহাওয়া ও ড্রেনেজ' : 'Live Weather & Drainage'}
                                </span>
                              </div>

                              <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 soft-panel">
                                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 muted-text">
                                    <Thermometer className="h-4 w-4 text-[#0284C7]" />
                                    <span>{lang === 'bn' ? 'তাপমাত্রা' : 'Temp'}</span>
                                  </div>
                                  <div className="mt-1 text-lg font-extrabold">
                                    {dashboard.weather.temperature_c}°C
                                  </div>
                                </div>

                                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 soft-panel">
                                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 muted-text">
                                    <CloudRain className="h-4 w-4 text-[#0891B2]" />
                                    <span>{lang === 'bn' ? '১২ ঘণ্টার বৃষ্টি' : '12h Rain'}</span>
                                  </div>
                                  <div className="mt-1 text-lg font-extrabold">
                                    {dashboard.weather.next_12h_rain_mm} mm
                                  </div>
                                </div>

                                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 soft-panel">
                                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 muted-text">
                                    <Droplets className="h-4 w-4 text-blue-600" />
                                    <span>{lang === 'bn' ? 'সম্ভাবনা' : 'Rain Prob'}</span>
                                  </div>
                                  <div className="mt-1 text-lg font-extrabold">
                                    {dashboard.weather.max_rain_prob_pct}%
                                  </div>
                                </div>

                                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 soft-panel">
                                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 muted-text">
                                    <Gauge className="h-4 w-4 text-teal-600" />
                                    <span>{lang === 'bn' ? 'ড্রেনেজ স্কোর' : 'Drainage'}</span>
                                  </div>
                                  <div className="mt-1 text-lg font-extrabold">
                                    {dashboard.area.drainage_score}/100
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                              <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50/75 px-3 py-2.5 text-blue-900">
                                <Droplets className="h-5 w-5 text-blue-600 shrink-0" />
                                <div>
                                  <div className="text-base font-extrabold leading-none">
                                    {dashboard.risk.counts.waterlogging}
                                  </div>
                                  <div className="text-xs font-bold mt-0.5">
                                    {lang === 'bn' ? 'জলাবদ্ধতা' : 'Waterlogging'}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50/75 px-3 py-2.5 text-red-900">
                                <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
                                <div>
                                  <div className="text-base font-extrabold leading-none">
                                    {dashboard.risk.counts.open_manhole}
                                  </div>
                                  <div className="text-xs font-bold mt-0.5">
                                    {lang === 'bn' ? 'খোলা ম্যানহোল' : 'Open Manhole'}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50/75 px-3 py-2.5 text-amber-900">
                                <Construction className="h-5 w-5 text-amber-600 shrink-0" />
                                <div>
                                  <div className="text-base font-extrabold leading-none">
                                    {dashboard.risk.counts.broken_road}
                                  </div>
                                  <div className="text-xs font-bold mt-0.5">
                                    {lang === 'bn' ? 'ভাঙা রাস্তা' : 'Broken Road'}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2.5 rounded-xl border border-violet-200 bg-violet-50/75 px-3 py-2.5 text-violet-900">
                                <Trash2 className="h-5 w-5 text-violet-600 shrink-0" />
                                <div>
                                  <div className="text-base font-extrabold leading-none">
                                    {dashboard.risk.counts.garbage_pile}
                                  </div>
                                  <div className="text-xs font-bold mt-0.5">
                                    {lang === 'bn' ? 'ময়লার স্তূপ' : 'Garbage Pile'}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 muted-text">
                              {lang === 'bn' ? 'সামগ্রিক ঝুঁকি স্কোর' : 'Composite Risk Score'}
                            </span>
                            <span
                              className={`rounded-full border px-3 py-0.5 text-xs font-extrabold uppercase ${riskBadgeClass(
                                dashboard.risk.level
                              )}`}
                            >
                              {dashboard.risk.level} RISK
                            </span>
                          </div>

                          <div className="mt-3 flex items-end gap-2">
                            <span className="text-5xl font-black tracking-tight text-[#0284C7]">
                              {dashboard.risk.score}
                            </span>
                            <span className="text-base font-bold text-slate-400 mb-1.5">/ 100</span>
                          </div>

                          <div className="mt-2.5 h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                dashboard.risk.level === 'high'
                                  ? 'bg-red-600'
                                  : dashboard.risk.level === 'medium'
                                    ? 'bg-amber-500'
                                    : 'bg-emerald-600'
                              }`}
                              style={{ width: `${dashboard.risk.score}%` }}
                            />
                          </div>

                          <div className="mt-5">
                            <div className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                              <ShieldAlert className="h-4 w-4 text-[#0284C7]" />
                              <span>{lang === 'bn' ? 'ঝুঁকির প্রধান কারণসমূহ' : 'Key Risk Drivers'}</span>
                            </div>
                            <ul className="space-y-2 text-sm text-slate-600 muted-text">
                              {(lang === 'bn'
                                ? dashboard.risk.reasons_bn
                                : dashboard.risk.reasons_en
                              ).map((reason, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <span className="text-[#0891B2] font-bold">•</span>
                                  <span>{reason}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Real-Life Visual Evidence Gallery (Drain, Waterlogging, Broken Road, Manhole) */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <div>
                          <h2 className="text-xl font-extrabold text-slate-900">
                            {lang === 'bn'
                              ? 'এলাকার বাস্তব চিত্র — জলাবদ্ধতা, ড্রেন ব্লক ও ভাঙা রাস্তা'
                              : 'On-Ground Visual Reports — Waterlogging, Drains & Roads'}
                          </h2>
                          <p className="text-sm text-slate-600 muted-text">
                            {lang === 'bn'
                              ? 'নাগরিকদের পাঠানো ও যাচাইকৃত সরেজমিন ছবিসহ সাম্প্রতিক সমস্যাসমূহ'
                              : 'Verified field photos & landmarks from this neighborhood'}
                          </p>
                        </div>
                        <Link
                          to="/map"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 px-4 py-2 text-sm font-bold text-[#0284C7] hover:bg-sky-100 transition"
                        >
                          <span>{lang === 'bn' ? 'সব রিপোর্ট ম্যাপে দেখুন' : 'View All on Map'}</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {dashboard.reports.slice(0, 4).map((rep) => (
                          <div
                            key={rep.id}
                            className="rounded-xl border border-slate-200 bg-[#F8FAFC] overflow-hidden soft-panel flex flex-col justify-between"
                          >
                            <div>
                              <div className="relative h-40 w-full">
                                <img
                                  src={rep.photo_url}
                                  alt={rep.title_en}
                                  className="h-full w-full object-cover"
                                />
                                <span className="absolute top-2 left-2 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-bold text-white uppercase">
                                  {rep.category.replace('_', ' ')}
                                </span>
                              </div>
                              <div className="p-3.5">
                                <h3 className="text-sm font-bold text-slate-900 line-clamp-2">
                                  {lang === 'bn' ? rep.title_bn : rep.title_en}
                                </h3>
                                <p className="mt-1 text-xs text-slate-600 muted-text">
                                  📍 {rep.landmark}
                                </p>
                              </div>
                            </div>
                            <div className="px-3.5 pb-3.5 flex items-center justify-between text-xs font-bold">
                              <span className="text-slate-600">
                                👍 {rep.still_there_count} Verified
                              </span>
                              <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                  `${rep.landmark}, ${dashboard.area.name_en}, Bangladesh`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#0284C7] hover:underline"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>Google Maps</span>
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Dedicated Portal Navigation Cards */}
                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {[
                        {
                          to: '/map',
                          icon: MapIcon,
                          title: lang === 'bn' ? 'লাইভ ম্যাপ ও সেফ রুট' : 'Live Hazard Map',
                          desc:
                            lang === 'bn'
                              ? 'খোলা ম্যানহোল, জলাবদ্ধতা পিন ও আশ্রয়কেন্দ্র দেখুন'
                              : 'Inspect hazard pins, shelters & Google Maps routes',
                        },
                        {
                          to: '/planner',
                          icon: Sliders,
                          title: lang === 'bn' ? 'সিমুলেটর ও প্ল্যানার' : 'Simulator & Planner',
                          desc:
                            lang === 'bn'
                              ? 'What-if সিমুলেশন ও বাজেট/ভলান্টিয়ার অ্যাকশন'
                              : 'Run What-if scenarios & prioritize actions',
                        },
                        {
                          to: '/authority',
                          icon: Building2,
                          title: lang === 'bn' ? 'ওয়ার্ড কর্তৃপক্ষ প্যানেল' : 'Ward Authority Center',
                          desc:
                            lang === 'bn'
                              ? 'ইউনিয়ন/ওয়ার্ড অফিসের সরাসরি টিম ডিসপ্যাচ ও স্ট্যাটাস'
                              : 'Official dispatch queue & transparency log',
                        },
                        {
                          to: '/assistant',
                          icon: MessageSquare,
                          title: lang === 'bn' ? 'বাংলা ভয়েস AI ও SOS' : 'Bangla AI & SOS',
                          desc:
                            lang === 'bn'
                              ? 'ভয়েসে প্রশ্ন করুন, অ্যালার্ট কার্ড ও অফলাইন গাইড পান'
                              : 'Voice Q&A, shareable alert cards & offline mode',
                        },
                      ].map((card) => {
                        const Icon = card.icon;
                        return (
                          <Link
                            key={card.to}
                            to={card.to}
                            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-[#0284C7] hover:shadow-md transition surface-card flex flex-col justify-between"
                          >
                            <div>
                              <div className="inline-flex rounded-xl bg-sky-50 p-2.5 text-[#0284C7] group-hover:bg-[#0284C7] group-hover:text-white transition">
                                <Icon className="h-5 w-5" />
                              </div>
                              <h3 className="mt-3 text-base font-extrabold text-slate-900">
                                {card.title}
                              </h3>
                              <p className="mt-1 text-sm text-slate-600 muted-text">{card.desc}</p>
                            </div>
                            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#0284C7]">
                              <span>{lang === 'bn' ? 'খুলুন' : 'Open'}</span>
                              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                            </span>
                          </Link>
                        );
                      })}
                    </section>

                    {/* 4 Urban Hazards & Citizen Action Guide */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card">
                      <div className="mb-4">
                        <h2 className="text-xl font-extrabold text-slate-900">
                          {lang === 'bn'
                            ? 'বর্ষা ও শহরের ৪টি প্রধান ঝুঁকি এবং নাগরিক করণীয়'
                            : '4 Key Urban Hazards & Citizen Safety Actions'}
                        </h2>
                        <p className="text-sm text-slate-600 muted-text">
                          {lang === 'bn'
                            ? 'প্রতিটি সমস্যার ধরন বুঝে দ্রুত রিপোর্ট করুন ও নিজেকে সুরক্ষিত রাখুন'
                            : 'Identify each hazard type, report with a photo, and stay safe'}
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                          {
                            img: '/images/flood-dhaka-1.jpg',
                            titleBn: 'বর্ষায় জলাবদ্ধতা',
                            titleEn: 'Monsoon Waterlogging',
                            tipBn: 'পানির উচ্চতা (গোড়ালি/হাঁটু/কোমর) উল্লেখ করে রিপোর্ট করুন ও বিকল্প রুট নিন।',
                            tipEn: 'Report water depth (Ankle/Knee/Waist) and use safe routes.',
                          },
                          {
                            img: '/images/drain-bd.jpg',
                            titleBn: 'খোলা ম্যানহোল ও ড্রেন',
                            titleEn: 'Open Manholes & Drains',
                            tipBn: 'পানির নিচে থাকা খোলা ম্যানহোলে লাল পতাকা/ব্যারিকেড দিন ও জরুরি রিপোর্ট করুন।',
                            tipEn: 'Mark uncovered pits with red flags & alert Ward Authority.',
                          },
                          {
                            img: '/images/road-broken-1.jpg',
                            titleBn: 'ভাঙা রাস্তা ও গর্ত',
                            titleEn: 'Broken Roads & Potholes',
                            tipBn: 'অ্যাম্বুলেন্স ও জরুরি গাড়ির নিরাপদ চলাচলের জন্য ভাঙা রাস্তার লোকেশন পিন করুন।',
                            tipEn: 'Pin water-filled craters to keep ambulance routes clear.',
                          },
                          {
                            img: '/images/garbage-dhaka.jpg',
                            titleBn: 'ময়লার স্তূপ ও ড্রেন ব্লক',
                            titleEn: 'Garbage & Clogged Drains',
                            tipBn: 'ড্রেনের মুখের পলিথিন পরিষ্কার করতে কমিউনিটি ক্লিনআপ টিমে যোগ দিন।',
                            tipEn: 'Join local cleanup drives to clear plastic-choked culverts.',
                          },
                        ].map((h) => (
                          <div
                            key={h.titleEn}
                            className="rounded-xl border border-slate-200 bg-[#F8FAFC] overflow-hidden soft-panel"
                          >
                            <img src={h.img} alt={h.titleEn} className="h-32 w-full object-cover" />
                            <div className="p-3.5">
                              <h3 className="text-sm font-extrabold text-slate-900">
                                {lang === 'bn' ? h.titleBn : h.titleEn}
                              </h3>
                              <p className="mt-1 text-xs text-slate-600 muted-text leading-relaxed">
                                {lang === 'bn' ? h.tipBn : h.tipEn}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Nearest Shelters Quick Summary on Dashboard */}
                    <section className="rounded-2xl border border-teal-200 bg-white p-6 shadow-sm surface-card">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <div>
                          <h2 className="text-xl font-extrabold text-slate-900">
                            {lang === 'bn'
                              ? `${dashboard.area.name_bn}-এর নিকটবর্তী আশ্রয়কেন্দ্র ও চিকিৎসা সেবা`
                              : `Nearest Safe Shelters & Medical Aid — ${dashboard.area.name_en}`}
                          </h2>
                          <p className="text-sm text-slate-600 muted-text">
                            {lang === 'bn'
                              ? 'জরুরি অবস্থায় সরাসরি Google Maps-এ পথ দেখে আশ্রয়কেন্দ্রে পৌঁছান'
                              : 'Direct Google Maps walking directions during flood emergencies'}
                          </p>
                        </div>
                        <Link
                          to="/relief"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 px-4 py-2 text-sm font-bold text-teal-800 hover:bg-teal-100"
                        >
                          <span>{lang === 'bn' ? 'ত্রাণ ও স্বাস্থ্য কেন্দ্র' : 'Relief & Health Hub'}</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {dashboard.shelters.map((s) => (
                          <div
                            key={s.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/40 p-4"
                          >
                            <div>
                              <span className="text-xs font-extrabold uppercase text-teal-800">
                                {s.shelter_type}
                              </span>
                              <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                                {lang === 'bn' ? s.name_bn : s.name_en}
                              </h3>
                              <p className="text-sm text-slate-600 muted-text">
                                Capacity: {s.capacity} • 📞 {s.phone}
                              </p>
                            </div>
                            <a
                              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                                `${s.name_en}, ${dashboard.area.name_en}, Bangladesh`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              <span>Google Maps</span>
                            </a>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Division-by-Division Real Bangladesh Climate Problem Gallery */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card">
                      <div className="mb-4">
                        <h2 className="text-xl font-extrabold text-slate-900">
                          {lang === 'bn'
                            ? 'বিভাগ অনুযায়ী বাংলাদেশের জলবায়ু ও বন্যা সমস্যা'
                            : 'Bangladesh Division-by-Division Climate & Flood Overview'}
                        </h2>
                        <p className="text-sm text-slate-600 muted-text">
                          {lang === 'bn'
                            ? 'যেকোনো বিভাগে ক্লিক করে সরাসরি সেই অঞ্চলের লাইভ আবহাওয়া, ড্রেনেজ ও রিপোর্ট দেখুন'
                            : 'Click any division below to inspect its live weather, drainage & hazard reports'}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        {[
                          {
                            slug: 'mirpur-10',
                            titleBn: 'ঢাকা (জলাবদ্ধতা ও ড্রেন)',
                            titleEn: 'Dhaka (Waterlogging & Drains)',
                            issueBn: 'বর্ষায় রাস্তা তলিয়ে যাওয়া ও ড্রেন ব্লক',
                            issueEn: 'Monsoon street flooding & clogged drains',
                            img: '/images/flood-dhaka-1.jpg',
                          },
                          {
                            slug: 'sylhet-zindabazar',
                            titleBn: 'সিলেট ও সুনামগঞ্জ (আকস্মিক বন্যা)',
                            titleEn: 'Sylhet & Sunamganj (Flash Flood)',
                            issueBn: 'সুরমা ও হাওর উপচে পাহাড়ি ঢল ও বন্যা',
                            issueEn: 'Surma overflow & sudden flash floods',
                            img: '/images/flood-sylhet.jpg',
                          },
                          {
                            slug: 'noakhali-maijdee',
                            titleBn: 'নোয়াখালী ও ফেনী (ভয়াবহ জলাবদ্ধতা)',
                            titleEn: 'Noakhali & Feni (Severe Flood)',
                            issueBn: 'খাল দখল ও মুহুরী নদীর পানিতে দীর্ঘস্থায়ী বন্যা',
                            issueEn: 'Blocked khals & prolonged floodwater',
                            img: '/images/flood-bd.jpg',
                          },
                          {
                            slug: 'chattogram-agrabad',
                            titleBn: 'চট্টগ্রাম ও কুমিল্লা (জোয়ার ও বন্যা)',
                            titleEn: 'Chattogram & Cumilla (Tidal Flood)',
                            issueBn: 'বহদ্দারহাট-আগ্রাবাদে জোয়ার ও বৃষ্টির পানি',
                            issueEn: 'Tidal surge & heavy monsoon waterlogging',
                            img: '/images/flood-ctg-1.jpg',
                          },
                          {
                            slug: 'kurigram-chilmari',
                            titleBn: 'কুড়িগ্রাম ও উপকূল (নদী ভাঙন)',
                            titleEn: 'Kurigram & Coastal (River Flood)',
                            issueBn: 'ব্রহ্মপুত্র ও উপকূলীয় বাঁধের ঝুঁকি',
                            issueEn: 'Riverbank erosion & embankment breach risk',
                            img: '/images/flood-kurigram.jpg',
                          },
                        ].map((div) => (
                          <button
                            key={div.slug}
                            onClick={() => handleSelectArea(div.slug)}
                            className={`text-left rounded-xl border overflow-hidden transition cursor-pointer ${
                              selectedSlug === div.slug
                                ? 'border-[#0284C7] ring-2 ring-[#0284C7]/25 bg-sky-50/40'
                                : 'border-slate-200 bg-[#F8FAFC] hover:border-[#0284C7] soft-panel'
                            }`}
                          >
                            <img
                              src={div.img}
                              alt={div.titleEn}
                              className="h-32 w-full object-cover"
                            />
                            <div className="p-3">
                              <div className="text-sm font-extrabold text-slate-900">
                                {lang === 'bn' ? div.titleBn : div.titleEn}
                              </div>
                              <p className="mt-1 text-xs text-slate-600 muted-text">
                                {lang === 'bn' ? div.issueBn : div.issueEn}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </section>

                    <ZoneLeaderboard
                      lang={lang}
                      areas={areas}
                      onSelectArea={(slug) => handleSelectArea(slug)}
                    />

                    {/* Unique Section Above Footer: 72-Hour Flood & Monsoon Action Timeline */}
                    <section className="rounded-2xl border border-cyan-200 bg-white p-6 shadow-sm surface-card">
                      <div className="mb-5">
                        <span className="inline-block rounded-full bg-cyan-50 px-3 py-1 text-xs font-extrabold text-[#0891B2] border border-cyan-200 mb-2">
                          {lang === 'bn' ? 'দুর্যোগ প্রস্তুতি গাইড' : '72-Hour Preparedness Protocol'}
                        </span>
                        <h2 className="text-xl font-extrabold text-slate-900">
                          {lang === 'bn'
                            ? 'বন্যা ও জলাবদ্ধতা মোকাবেলায় ৭২ ঘণ্টার নাগরিক অ্যাকশন টাইমলাইন'
                            : '72-Hour Monsoon & Flood Citizen Action Timeline'}
                        </h2>
                        <p className="text-sm text-slate-600 muted-text">
                          {lang === 'bn'
                            ? 'ভারী বৃষ্টির আগে, জলাবদ্ধতা চলাকালীন এবং পানি নামার পর কী পদক্ষেপ নেবেন'
                            : 'Step-by-step community actions before rain, during flooding, and post-recession'}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                          {
                            phaseBn: 'ধাপ ১: বৃষ্টির আগে (প্রতিরোধ)',
                            phaseEn: 'Phase 1: Before Heavy Rain',
                            badge: '0–24 HRS',
                            color: 'border-sky-200 bg-sky-50/40',
                            itemsBn: [
                              'বাড়ির সামনের ড্রেন ও কালভার্টের পলিথিন পরিষ্কার করুন।',
                              'অফলাইন মোডের জন্য এলাকার ম্যাপ ও আশ্রয়কেন্দ্র সেভ রাখুন।',
                              'জরুরি ওষুধ, শুকনো খাবার, টর্চ ও পাওয়ার ব্যাংক চার্জ দিন।',
                            ],
                            itemsEn: [
                              'Clear plastic waste from neighborhood drain grates.',
                              'Cache local shelters & hazards for Offline Emergency Mode.',
                              'Charge power banks and pack dry food & essential medicine.',
                            ],
                          },
                          {
                            phaseBn: 'ধাপ ২: জলাবদ্ধতা চলাকালীন (সুরক্ষা)',
                            phaseEn: 'Phase 2: During Waterlogging',
                            badge: '24–48 HRS',
                            color: 'border-amber-200 bg-amber-50/40',
                            itemsBn: [
                              'খোলা ম্যানহোল ও বৈদ্যুতিক খুঁটি থেকে অন্তত ১০ ফুট দূরে থাকুন।',
                              'পানির উচ্চতা (গোড়ালি/হাঁটু/কোমর) ম্যাপে রিপোর্ট করে প্রতিবেশীদের সতর্ক করুন।',
                              '১-ক্লিক অ্যালার্ট কার্ড পরিবারের WhatsApp গ্রুপে শেয়ার করুন।',
                            ],
                            itemsEn: [
                              'Stay 10ft clear of submerged open manholes & electric poles.',
                              'Report water depth on Amar Alaka to warn commuters.',
                              'Share the 1-Click Alert Card with family & neighbors.',
                            ],
                          },
                          {
                            phaseBn: 'ধাপ ৩: পানি নামার পর (পুনরুদ্ধার)',
                            phaseEn: 'Phase 3: Post-Flood Recovery',
                            badge: '48–72 HRS',
                            color: 'border-emerald-200 bg-emerald-50/40',
                            itemsBn: [
                              'সমাধান হওয়া জায়গায় "Resolved" ভোট দিন ও ভাঙা রাস্তা রিপোর্ট করুন।',
                              'ডেঙ্গু প্রতিরোধে জমা পানি সরান ও সিটি কর্পোরেশন ফগিং টিমে জানান।',
                              'পানিবাহিত রোগ এড়াতে বিশুদ্ধ পানি ও ORS ব্যবহার করুন।',
                            ],
                            itemsEn: [
                              'Mark cleared spots as "Resolved" & report road damage.',
                              'Drain stagnant water to prevent dengue & request fogging.',
                              'Use purified drinking water & ORS to prevent waterborne illness.',
                            ],
                          },
                        ].map((p) => (
                          <div
                            key={p.badge}
                            className={`rounded-xl border p-4 soft-panel ${p.color}`}
                          >
                            <span className="inline-block rounded-md bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#0284C7] border border-slate-200">
                              {p.badge}
                            </span>
                            <h3 className="mt-2 text-base font-extrabold text-slate-900">
                              {lang === 'bn' ? p.phaseBn : p.phaseEn}
                            </h3>
                            <ul className="mt-2.5 space-y-2 text-xs text-slate-700 muted-text leading-relaxed">
                              {(lang === 'bn' ? p.itemsBn : p.itemsEn).map((it, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="font-bold text-[#0891B2]">✓</span>
                                  <span>{it}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                }
              />

              {/* PAGE 2: LIVE MAP & HAZARDS */}
              <Route
                path="/map"
                element={
                  <RiskMap
                    lang={lang}
                    area={dashboard.area}
                    reports={dashboard.reports}
                    shelters={dashboard.shelters}
                    riskScore={dashboard.risk.score}
                    onVote={handleVote}
                  />
                }
              />

              {/* PAGE 3: SIMULATOR, PLANNER & LEADERBOARD */}
              <Route
                path="/planner"
                element={
                  <div className="space-y-6">
                    <SimulatorAndPlanner
                      lang={lang}
                      areaSlug={dashboard.area.slug}
                      cleanups={dashboard.cleanups}
                      onJoinCleanup={handleJoinCleanup}
                    />
                    {/* 4 Urban Hazards & Citizen Action Guide */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card">
                      <div className="mb-4">
                        <h2 className="text-xl font-extrabold text-slate-900">
                          {lang === 'bn'
                            ? 'বর্ষা ও শহরের ৪টি প্রধান ঝুঁকি এবং নাগরিক করণীয়'
                            : '4 Key Urban Hazards & Citizen Safety Actions'}
                        </h2>
                        <p className="text-sm text-slate-600 muted-text">
                          {lang === 'bn'
                            ? 'প্রতিটি সমস্যার ধরন বুঝে দ্রুত রিপোর্ট করুন ও নিজেকে সুরক্ষিত রাখুন'
                            : 'Identify each hazard type, report with a photo, and stay safe'}
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                          {
                            img: '/images/flood-dhaka-1.jpg',
                            titleBn: 'বর্ষায় জলাবদ্ধতা',
                            titleEn: 'Monsoon Waterlogging',
                            tipBn: 'পানির উচ্চতা (গোড়ালি/হাঁটু/কোমর) উল্লেখ করে রিপোর্ট করুন ও বিকল্প রুট নিন।',
                            tipEn: 'Report water depth (Ankle/Knee/Waist) and use safe routes.',
                          },
                          {
                            img: '/images/drain-bd.jpg',
                            titleBn: 'খোলা ম্যানহোল ও ড্রেন',
                            titleEn: 'Open Manholes & Drains',
                            tipBn: 'পানির নিচে থাকা খোলা ম্যানহোলে লাল পতাকা/ব্যারিকেড দিন ও জরুরি রিপোর্ট করুন।',
                            tipEn: 'Mark uncovered pits with red flags & alert Ward Authority.',
                          },
                          {
                            img: '/images/road-broken-1.jpg',
                            titleBn: 'ভাঙা রাস্তা ও গর্ত',
                            titleEn: 'Broken Roads & Potholes',
                            tipBn: 'অ্যাম্বুলেন্স ও জরুরি গাড়ির নিরাপদ চলাচলের জন্য ভাঙা রাস্তার লোকেশন পিন করুন।',
                            tipEn: 'Pin water-filled craters to keep ambulance routes clear.',
                          },
                          {
                            img: '/images/garbage-dhaka.jpg',
                            titleBn: 'ময়লার স্তূপ ও ড্রেন ব্লক',
                            titleEn: 'Garbage & Clogged Drains',
                            tipBn: 'ড্রেনের মুখের পলিথিন পরিষ্কার করতে কমিউনিটি ক্লিনআপ টিমে যোগ দিন।',
                            tipEn: 'Join local cleanup drives to clear plastic-choked culverts.',
                          },
                        ].map((h) => (
                          <div
                            key={h.titleEn}
                            className="rounded-xl border border-slate-200 bg-[#F8FAFC] overflow-hidden soft-panel"
                          >
                            <img src={h.img} alt={h.titleEn} className="h-32 w-full object-cover" />
                            <div className="p-3.5">
                              <h3 className="text-sm font-extrabold text-slate-900">
                                {lang === 'bn' ? h.titleBn : h.titleEn}
                              </h3>
                              <p className="mt-1 text-xs text-slate-600 muted-text leading-relaxed">
                                {lang === 'bn' ? h.tipBn : h.tipEn}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Nearest Shelters Quick Summary on Dashboard */}
                    <section className="rounded-2xl border border-teal-200 bg-white p-6 shadow-sm surface-card">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <div>
                          <h2 className="text-xl font-extrabold text-slate-900">
                            {lang === 'bn'
                              ? `${dashboard.area.name_bn}-এর নিকটবর্তী আশ্রয়কেন্দ্র ও চিকিৎসা সেবা`
                              : `Nearest Safe Shelters & Medical Aid — ${dashboard.area.name_en}`}
                          </h2>
                          <p className="text-sm text-slate-600 muted-text">
                            {lang === 'bn'
                              ? 'জরুরি অবস্থায় সরাসরি Google Maps-এ পথ দেখে আশ্রয়কেন্দ্রে পৌঁছান'
                              : 'Direct Google Maps walking directions during flood emergencies'}
                          </p>
                        </div>
                        <Link
                          to="/relief"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 px-4 py-2 text-sm font-bold text-teal-800 hover:bg-teal-100"
                        >
                          <span>{lang === 'bn' ? 'ত্রাণ ও স্বাস্থ্য কেন্দ্র' : 'Relief & Health Hub'}</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {dashboard.shelters.map((s) => (
                          <div
                            key={s.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/40 p-4"
                          >
                            <div>
                              <span className="text-xs font-extrabold uppercase text-teal-800">
                                {s.shelter_type}
                              </span>
                              <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                                {lang === 'bn' ? s.name_bn : s.name_en}
                              </h3>
                              <p className="text-sm text-slate-600 muted-text">
                                Capacity: {s.capacity} • 📞 {s.phone}
                              </p>
                            </div>
                            <a
                              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                                `${s.name_en}, ${dashboard.area.name_en}, Bangladesh`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              <span>Google Maps</span>
                            </a>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Division-by-Division Real Bangladesh Climate Problem Gallery */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card">
                      <div className="mb-4">
                        <h2 className="text-xl font-extrabold text-slate-900">
                          {lang === 'bn'
                            ? 'বিভাগ অনুযায়ী বাংলাদেশের জলবায়ু ও বন্যা সমস্যা'
                            : 'Bangladesh Division-by-Division Climate & Flood Overview'}
                        </h2>
                        <p className="text-sm text-slate-600 muted-text">
                          {lang === 'bn'
                            ? 'যেকোনো বিভাগে ক্লিক করে সরাসরি সেই অঞ্চলের লাইভ আবহাওয়া, ড্রেনেজ ও রিপোর্ট দেখুন'
                            : 'Click any division below to inspect its live weather, drainage & hazard reports'}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        {[
                          {
                            slug: 'mirpur-10',
                            titleBn: 'ঢাকা (জলাবদ্ধতা ও ড্রেন)',
                            titleEn: 'Dhaka (Waterlogging & Drains)',
                            issueBn: 'বর্ষায় রাস্তা তলিয়ে যাওয়া ও ড্রেন ব্লক',
                            issueEn: 'Monsoon street flooding & clogged drains',
                            img: '/images/flood-dhaka-1.jpg',
                          },
                          {
                            slug: 'sylhet-zindabazar',
                            titleBn: 'সিলেট ও সুনামগঞ্জ (আকস্মিক বন্যা)',
                            titleEn: 'Sylhet & Sunamganj (Flash Flood)',
                            issueBn: 'সুরমা ও হাওর উপচে পাহাড়ি ঢল ও বন্যা',
                            issueEn: 'Surma overflow & sudden flash floods',
                            img: '/images/flood-sylhet.jpg',
                          },
                          {
                            slug: 'noakhali-maijdee',
                            titleBn: 'নোয়াখালী ও ফেনী (ভয়াবহ জলাবদ্ধতা)',
                            titleEn: 'Noakhali & Feni (Severe Flood)',
                            issueBn: 'খাল দখল ও মুহুরী নদীর পানিতে দীর্ঘস্থায়ী বন্যা',
                            issueEn: 'Blocked khals & prolonged floodwater',
                            img: '/images/flood-bd.jpg',
                          },
                          {
                            slug: 'chattogram-agrabad',
                            titleBn: 'চট্টগ্রাম ও কুমিল্লা (জোয়ার ও বন্যা)',
                            titleEn: 'Chattogram & Cumilla (Tidal Flood)',
                            issueBn: 'বহদ্দারহাট-আগ্রাবাদে জোয়ার ও বৃষ্টির পানি',
                            issueEn: 'Tidal surge & heavy monsoon waterlogging',
                            img: '/images/flood-ctg-1.jpg',
                          },
                          {
                            slug: 'kurigram-chilmari',
                            titleBn: 'কুড়িগ্রাম ও উপকূল (নদী ভাঙন)',
                            titleEn: 'Kurigram & Coastal (River Flood)',
                            issueBn: 'ব্রহ্মপুত্র ও উপকূলীয় বাঁধের ঝুঁকি',
                            issueEn: 'Riverbank erosion & embankment breach risk',
                            img: '/images/flood-kurigram.jpg',
                          },
                        ].map((div) => (
                          <button
                            key={div.slug}
                            onClick={() => handleSelectArea(div.slug)}
                            className={`text-left rounded-xl border overflow-hidden transition cursor-pointer ${
                              selectedSlug === div.slug
                                ? 'border-[#0284C7] ring-2 ring-[#0284C7]/25 bg-sky-50/40'
                                : 'border-slate-200 bg-[#F8FAFC] hover:border-[#0284C7] soft-panel'
                            }`}
                          >
                            <img
                              src={div.img}
                              alt={div.titleEn}
                              className="h-32 w-full object-cover"
                            />
                            <div className="p-3">
                              <div className="text-sm font-extrabold text-slate-900">
                                {lang === 'bn' ? div.titleBn : div.titleEn}
                              </div>
                              <p className="mt-1 text-xs text-slate-600 muted-text">
                                {lang === 'bn' ? div.issueBn : div.issueEn}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </section>

                    <ZoneLeaderboard
                      lang={lang}
                      areas={areas}
                      onSelectArea={(slug) => handleSelectArea(slug)}
                    />

                    {/* Unique Section Above Footer: 72-Hour Flood & Monsoon Action Timeline */}
                    <section className="rounded-2xl border border-cyan-200 bg-white p-6 shadow-sm surface-card">
                      <div className="mb-5">
                        <span className="inline-block rounded-full bg-cyan-50 px-3 py-1 text-xs font-extrabold text-[#0891B2] border border-cyan-200 mb-2">
                          {lang === 'bn' ? 'দুর্যোগ প্রস্তুতি গাইড' : '72-Hour Preparedness Protocol'}
                        </span>
                        <h2 className="text-xl font-extrabold text-slate-900">
                          {lang === 'bn'
                            ? 'বন্যা ও জলাবদ্ধতা মোকাবেলায় ৭২ ঘণ্টার নাগরিক অ্যাকশন টাইমলাইন'
                            : '72-Hour Monsoon & Flood Citizen Action Timeline'}
                        </h2>
                        <p className="text-sm text-slate-600 muted-text">
                          {lang === 'bn'
                            ? 'ভারী বৃষ্টির আগে, জলাবদ্ধতা চলাকালীন এবং পানি নামার পর কী পদক্ষেপ নেবেন'
                            : 'Step-by-step community actions before rain, during flooding, and post-recession'}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                          {
                            phaseBn: 'ধাপ ১: বৃষ্টির আগে (প্রতিরোধ)',
                            phaseEn: 'Phase 1: Before Heavy Rain',
                            badge: '0–24 HRS',
                            color: 'border-sky-200 bg-sky-50/40',
                            itemsBn: [
                              'বাড়ির সামনের ড্রেন ও কালভার্টের পলিথিন পরিষ্কার করুন।',
                              'অফলাইন মোডের জন্য এলাকার ম্যাপ ও আশ্রয়কেন্দ্র সেভ রাখুন।',
                              'জরুরি ওষুধ, শুকনো খাবার, টর্চ ও পাওয়ার ব্যাংক চার্জ দিন।',
                            ],
                            itemsEn: [
                              'Clear plastic waste from neighborhood drain grates.',
                              'Cache local shelters & hazards for Offline Emergency Mode.',
                              'Charge power banks and pack dry food & essential medicine.',
                            ],
                          },
                          {
                            phaseBn: 'ধাপ ২: জলাবদ্ধতা চলাকালীন (সুরক্ষা)',
                            phaseEn: 'Phase 2: During Waterlogging',
                            badge: '24–48 HRS',
                            color: 'border-amber-200 bg-amber-50/40',
                            itemsBn: [
                              'খোলা ম্যানহোল ও বৈদ্যুতিক খুঁটি থেকে অন্তত ১০ ফুট দূরে থাকুন।',
                              'পানির উচ্চতা (গোড়ালি/হাঁটু/কোমর) ম্যাপে রিপোর্ট করে প্রতিবেশীদের সতর্ক করুন।',
                              '১-ক্লিক অ্যালার্ট কার্ড পরিবারের WhatsApp গ্রুপে শেয়ার করুন।',
                            ],
                            itemsEn: [
                              'Stay 10ft clear of submerged open manholes & electric poles.',
                              'Report water depth on Amar Alaka to warn commuters.',
                              'Share the 1-Click Alert Card with family & neighbors.',
                            ],
                          },
                          {
                            phaseBn: 'ধাপ ৩: পানি নামার পর (পুনরুদ্ধার)',
                            phaseEn: 'Phase 3: Post-Flood Recovery',
                            badge: '48–72 HRS',
                            color: 'border-emerald-200 bg-emerald-50/40',
                            itemsBn: [
                              'সমাধান হওয়া জায়গায় "Resolved" ভোট দিন ও ভাঙা রাস্তা রিপোর্ট করুন।',
                              'ডেঙ্গু প্রতিরোধে জমা পানি সরান ও সিটি কর্পোরেশন ফগিং টিমে জানান।',
                              'পানিবাহিত রোগ এড়াতে বিশুদ্ধ পানি ও ORS ব্যবহার করুন।',
                            ],
                            itemsEn: [
                              'Mark cleared spots as "Resolved" & report road damage.',
                              'Drain stagnant water to prevent dengue & request fogging.',
                              'Use purified drinking water & ORS to prevent waterborne illness.',
                            ],
                          },
                        ].map((p) => (
                          <div
                            key={p.badge}
                            className={`rounded-xl border p-4 soft-panel ${p.color}`}
                          >
                            <span className="inline-block rounded-md bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#0284C7] border border-slate-200">
                              {p.badge}
                            </span>
                            <h3 className="mt-2 text-base font-extrabold text-slate-900">
                              {lang === 'bn' ? p.phaseBn : p.phaseEn}
                            </h3>
                            <ul className="mt-2.5 space-y-2 text-xs text-slate-700 muted-text leading-relaxed">
                              {(lang === 'bn' ? p.itemsBn : p.itemsEn).map((it, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="font-bold text-[#0891B2]">✓</span>
                                  <span>{it}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                }
              />

              {/* PAGE 4: CITY CORP, UNION PARISHAD & UNICEF AUTHORITY HUB */}
              <Route
                path="/authority"
                element={
                  <AuthorityCommandPanel
                    lang={lang}
                    areaSlug={dashboard.area.slug}
                    user={user}
                    reports={dashboard.reports}
                    missions={dashboard.missions || []}
                    onUpdated={async () => {
                      await loadDashboard(selectedSlug, false);
                      await loadAreas();
                    }}
                    onOpenAuth={() => setShowAuth(true)}
                  />
                }
              />

              {/* PAGE 5: BANGLA AI ASSISTANT, EVIDENCE & EMERGENCY CHECKLIST */}
              <Route
                path="/assistant"
                element={
                  <div className="space-y-6">
                    <BanglaAssistantAndEvidence lang={lang} data={dashboard} />

                    <section className="rounded-2xl border border-cyan-200 bg-white p-6 shadow-sm surface-card">
                      <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                        {lang === 'bn'
                          ? 'দুর্যোগ ও জলাবদ্ধতা জরুরি প্রস্তুতি চেকলিস্ট (অফলাইন সেভড)'
                          : 'Flood & Waterlogging Preparedness Checklist (Saved Offline)'}
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                        {[
                          lang === 'bn'
                            ? 'বর্ষার পানিতে খোলা ম্যানহোল ও ছেঁড়া তার থেকে অন্তত ১০ ফুট দূরে থাকুন'
                            : 'Stay at least 10ft away from submerged manholes & fallen wires',
                          lang === 'bn'
                            ? 'জরুরি ওষুধ, শুকনো খাবার, বিশুদ্ধ পানি ও চার্জড পাওয়ার ব্যাংক রাখুন'
                            : 'Keep dry food, clean water, essential medicine & power bank ready',
                          lang === 'bn'
                            ? `কাছের আশ্রয়কেন্দ্র: ${dashboard.shelters[0]?.name_bn || 'সরকারি স্কুল'}`
                            : `Nearest Shelter: ${dashboard.shelters[0]?.name_en || 'Local Govt. School'}`,
                        ].map((tip, i) => (
                          <div
                            key={i}
                            className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 font-semibold soft-panel"
                          >
                            <CheckSquare className="h-5 w-5 text-[#0891B2] shrink-0 mt-0.5" />
                            <span>{tip}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                }
              />
              {/* PAGE 6: COMMUNITY RELIEF & HEALTH HUB */}
              <Route
                path="/relief"
                element={
                  <ReliefAndHealthHub
                    lang={lang}
                    area={dashboard.area}
                    items={dashboard.relief_items || []}
                    onUpdated={async () => {
                      await loadDashboard(selectedSlug, false);
                    }}
                  />
                }
              />

              {/* PAGE 7: CIVIC BUDGET AUDIT & FAMILY RESCUE HUB */}
              <Route
                path="/civic-hub"
                element={<CivicAuditAndRescueHub lang={lang} area={dashboard.area} />}
              />
            </Routes>
        )}
      </main>

      <Footer lang={lang} />

      {showAuth && (
        <AuthModal
          lang={lang}
          areas={areas}
          onClose={() => setShowAuth(false)}
          onSuccess={(token, authUser) => {
            saveAuth(token, authUser);
            setUser(authUser);
          }}
        />
      )}

      {showReport && dashboard && (
        <ReportModal
          lang={lang}
          area={dashboard.area}
          onClose={() => setShowReport(false)}
          onCreated={async (created) => {
            setSubmittedNotice({
              title: lang === 'bn' ? created.title_bn : created.title_en,
              landmark: created.landmark,
              photoUrl: created.photo_url,
            });
            await loadDashboard(selectedSlug, false);
            await loadAreas();
          }}
        />
      )}
    </div>
  );
}

export default App;
