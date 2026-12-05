import { NavLink } from 'react-router-dom';
import {
  Building,
  Contrast,
  HeartPulse,
  Languages,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map,
  MapPin,
  MessageSquare,
  PlusCircle,
  ShieldAlert,
  Sliders,
  UserCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { Area, AuthUser, Lang } from '../types';

interface NavbarProps {
  lang: Lang;
  onToggleLang: () => void;
  highContrast: boolean;
  onToggleContrast: () => void;
  largeText: boolean;
  onToggleLargeText: () => void;
  offlineMode: boolean;
  onToggleOffline: () => void;
  areas: Area[];
  selectedSlug: string;
  onSelectArea: (slug: string) => void;
  user: AuthUser | null;
  onOpenAuth: () => void;
  onQuickDemoLogin: () => void;
  onLogout: () => void;
  onOpenReport: () => void;
}

export function Navbar({
  lang,
  onToggleLang,
  highContrast,
  onToggleContrast,
  largeText,
  onToggleLargeText,
  offlineMode,
  onToggleOffline,
  areas,
  selectedSlug,
  onSelectArea,
  user,
  onOpenAuth,
  onQuickDemoLogin,
  onLogout,
  onOpenReport,
}: NavbarProps) {
  const ZONE_BN: Record<string, string> = {
    Dhaka: 'ঢাকা বিভাগ',
    'Sylhet Division': 'সিলেট ও সুনামগঞ্জ',
    'Noakhali & Feni': 'নোয়াখালী ও ফেনী',
    'Chattogram & Cumilla': 'চট্টগ্রাম ও কুমিল্লা',
    'Northern & Coastal': 'উত্তরাঞ্চল ও উপকূল',
  };

  const zones = Array.from(new Set(areas.map((a) => a.parent_zone)));
  const currentArea = areas.find((a) => a.slug === selectedSlug) || areas[0];
  const currentZone = currentArea?.parent_zone || zones[0] || 'Mirpur';
  const subAreas = areas.filter((a) => a.parent_zone === currentZone);

  const handleZoneChange = (newZone: string) => {
    const firstInZone = areas.find((a) => a.parent_zone === newZone);
    if (firstInZone) onSelectArea(firstInZone.slug);
  };

  const navItems = [
    {
      to: '/',
      icon: LayoutDashboard,
      label: lang === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard',
    },
    {
      to: '/map',
      icon: Map,
      label: lang === 'bn' ? 'লাইভ ম্যাপ' : 'Live Map',
    },
    {
      to: '/planner',
      icon: Sliders,
      label: lang === 'bn' ? 'সিমুলেটর ও প্ল্যানার' : 'Simulator & Planner',
    },
    {
      to: '/authority',
      icon: Building,
      label: lang === 'bn' ? 'কর্তৃপক্ষ প্যানেল' : 'Ward Authority',
    },
    {
      to: '/assistant',
      icon: MessageSquare,
      label: lang === 'bn' ? 'বাংলা AI ও জরুরি' : 'Bangla AI & SOS',
    },
    {
      to: '/relief',
      icon: HeartPulse,
      label: lang === 'bn' ? 'ত্রাণ ও স্বাস্থ্য' : 'Relief & Health',
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md surface-card shadow-xs">
      <div className="mx-auto flex max-w-7xl flex-col gap-3.5 px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Brand */}
          <NavLink to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0891B2] text-white shadow-sm">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight text-slate-900">
                  {lang === 'bn' ? 'আমার এলাকা' : 'Amar Alaka'}
                </span>
                <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-xs font-bold text-cyan-800 border border-cyan-200">
                  {areas.length} {lang === 'bn' ? 'টি বাংলাদেশ এলাকা' : 'BD Climate Areas'}
                </span>
              </div>
              <p className="text-sm text-slate-500 muted-text">
                {lang === 'bn'
                  ? 'বাংলাদেশ নাগরিক নিরাপত্তা ও বন্যা-জলবায়ু ঝুঁকি পোর্টাল'
                  : 'Bangladesh Flood, Drainage & Climate Action Network'}
              </p>
            </div>
          </NavLink>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onOpenReport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0891B2] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 transition cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{lang === 'bn' ? 'বিপদ রিপোর্ট' : 'Report Hazard'}</span>
            </button>

            <button
              onClick={onToggleOffline}
              title="Low-Internet Emergency Mode"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition cursor-pointer ${
                offlineMode
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 surface-card'
              }`}
            >
              {offlineMode ? (
                <WifiOff className="h-4 w-4" />
              ) : (
                <Wifi className="h-4 w-4 text-cyan-600" />
              )}
              <span>
                {offlineMode
                  ? lang === 'bn'
                    ? 'অফলাইন'
                    : 'Offline'
                  : lang === 'bn'
                    ? 'অনলাইন'
                    : 'Live'}
              </span>
            </button>

            <button
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 surface-card cursor-pointer"
            >
              <Languages className="h-4 w-4 text-[#0284C7]" />
              <span>{lang === 'bn' ? 'EN' : 'বাংলা'}</span>
            </button>

            <button
              onClick={onToggleLargeText}
              title="Toggle Larger Text"
              className={`inline-flex items-center rounded-xl border px-3 py-2.5 text-sm font-extrabold transition cursor-pointer ${
                largeText
                  ? 'border-[#0284C7] bg-sky-50 text-[#0284C7]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 surface-card'
              }`}
            >
              A+
            </button>

            <button
              onClick={onToggleContrast}
              title="High-Contrast Accessibility Mode"
              className={`inline-flex items-center rounded-xl border px-3 py-2.5 text-sm font-semibold transition cursor-pointer ${
                highContrast
                  ? 'border-cyan-400 bg-cyan-950 text-cyan-200'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 surface-card'
              }`}
            >
              <Contrast className="h-4 w-4" />
            </button>

            {user ? (
              <div className="flex items-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 px-3 py-2 text-sm font-semibold text-cyan-950">
                {user.role === 'authority' ? (
                  <Building className="h-4 w-4 text-[#0284C7]" />
                ) : (
                  <UserCheck className="h-4 w-4 text-teal-700" />
                )}
                <div className="leading-tight">
                  <span className="block">{user.name}</span>
                  <span className="block text-[11px] font-bold uppercase text-[#0284C7]">
                    {user.role === 'authority'
                      ? lang === 'bn'
                        ? 'ওয়ার্ড কর্তৃপক্ষ'
                        : 'Ward Authority'
                      : lang === 'bn'
                        ? 'এলাকাবাসী'
                        : 'Resident'}
                  </span>
                </div>
                <button
                  onClick={onLogout}
                  title="Logout"
                  className="ml-1 text-cyan-700 hover:text-red-600 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={onQuickDemoLogin}
                  title="Instant 1-Click Judge Demo Login"
                  className="inline-flex items-center gap-1 rounded-xl border border-cyan-300 bg-cyan-50 px-3 py-2.5 text-xs font-extrabold text-cyan-900 hover:bg-cyan-100 cursor-pointer"
                >
                  <span>⚡ {lang === 'bn' ? 'ডেমো জাজ' : 'Demo Judge'}</span>
                </button>
                <button
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#0284C7] bg-sky-50 px-3.5 py-2.5 text-sm font-bold text-[#0284C7] hover:bg-sky-100 cursor-pointer"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{lang === 'bn' ? 'লগইন' : 'Login'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Multi-Page Navigation + 2-Level Zone Selector */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-t border-slate-100 pt-3">
          <nav className="flex flex-wrap items-center justify-between lg:justify-start gap-2.5 flex-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                      isActive
                        ? 'bg-[#0284C7] text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100 surface-card'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 soft-panel">
            <MapPin className="h-4 w-4 text-[#0284C7]" />
            <select
              aria-label="Select Main Zone"
              value={currentZone}
              onChange={(e) => handleZoneChange(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-sm font-bold text-slate-900 focus:outline-none cursor-pointer"
            >
              {zones.map((z) => (
                <option key={z} value={z}>
                  {lang === 'bn' ? ZONE_BN[z] || z : z}
                </option>
              ))}
            </select>
            <span className="text-slate-400">/</span>
            <select
              aria-label="Select Sub Area"
              value={selectedSlug}
              onChange={(e) => onSelectArea(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-sm font-bold text-[#0284C7] focus:outline-none cursor-pointer max-w-[230px]"
            >
              {subAreas.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {lang === 'bn' ? a.name_bn : a.name_en} ({a.active_report_count})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </header>
  );
}
