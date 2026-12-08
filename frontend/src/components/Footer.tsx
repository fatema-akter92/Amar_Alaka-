import { Link } from 'react-router-dom';
import { Mail, MapPin, PhoneCall, ShieldAlert } from 'lucide-react';
import type { Lang } from '../types';

interface FooterProps {
  lang: Lang;
}

export function Footer({ lang }: FooterProps) {
  return (
    <footer className="mt-8 border-t-2 border-[#0284C7]/25 bg-white text-slate-700 surface-card shadow-inner">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Brand & Local Mission */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0891B2] text-white shadow-xs">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <span className="text-lg font-extrabold text-slate-900">
                  {lang === 'bn' ? 'আমার এলাকা' : 'Amar Alaka'}
                </span>
                <span className="block text-[11px] font-bold text-[#0891B2]">
                  {lang === 'bn' ? 'নাগরিক নিরাপত্তা নেটওয়ার্ক' : 'Civic Resilience Network'}
                </span>
              </div>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600 muted-text">
              {lang === 'bn'
                ? 'বাংলাদেশের বন্যা ও জলাবদ্ধতা-প্রবণ অঞ্চল (ঢাকা, সিলেট, নোয়াখালী, ফেনী, চট্টগ্রাম, কুড়িগ্রাম ও সাতক্ষীরা)-এর জলবায়ু ঝুঁকি ও নাগরিক নিরাপত্তার সমন্বিত প্ল্যাটফর্ম।'
                : 'Nationwide climate resilience network connecting citizens and local authorities across flood-prone regions of Bangladesh.'}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-slate-600 muted-text">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#0284C7]" />
                {lang === 'bn' ? 'বাংলাদেশ (২৩+ এলাকা)' : 'Bangladesh (23+ Areas)'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-[#0284C7]" />
                support@amarelaka.org
              </span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
              {lang === 'bn' ? 'দ্রুত নেভিগেশন' : 'Platform Sections'}
            </h4>
            <ul className="grid grid-cols-1 gap-1.5 text-xs font-semibold">
              <li>
                <Link to="/" className="text-slate-600 hover:text-[#0284C7] muted-text transition">
                  → {lang === 'bn' ? 'এলাকার ড্যাশবোর্ড' : 'Area Risk Dashboard'}
                </Link>
              </li>
              <li>
                <Link to="/map" className="text-slate-600 hover:text-[#0284C7] muted-text transition">
                  → {lang === 'bn' ? 'লাইভ ঝুঁকি ম্যাপ ও সেফ রুট' : 'Live Hazard Map & Shelters'}
                </Link>
              </li>
              <li>
                <Link to="/planner" className="text-slate-600 hover:text-[#0284C7] muted-text transition">
                  → {lang === 'bn' ? 'সিমুলেটর ও অ্যাকশন প্ল্যানার' : 'Climate Simulator & Planner'}
                </Link>
              </li>
              <li>
                <Link to="/authority" className="text-slate-600 hover:text-[#0284C7] muted-text transition">
                  → {lang === 'bn' ? 'ইউনিয়ন / ওয়ার্ড কর্তৃপক্ষ প্যানেল' : 'Ward Authority Center'}
                </Link>
              </li>
              <li>
                <Link to="/relief" className="text-slate-600 hover:text-[#0284C7] muted-text transition">
                  → {lang === 'bn' ? 'ত্রাণ ও স্বাস্থ্য সহায়তা কেন্দ্র' : 'Relief & Health Hub'}
                </Link>
              </li>
              <li>
                <Link to="/civic-hub" className="text-slate-600 hover:text-[#0284C7] muted-text transition">
                  → {lang === 'bn' ? 'নাগরিক ভোট ও রেসকিউ হাব' : 'Citizen Vote & Rescue Hub'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Bangladesh Emergency Hotlines */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
              {lang === 'bn' ? 'জরুরি হেল্পলাইন (২৪/৭)' : 'Emergency Hotlines (24/7)'}
            </h4>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 font-extrabold text-red-700">
                <PhoneCall className="h-3 w-3" /> 999 {lang === 'bn' ? 'জরুরি' : 'Emergency'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-bold text-amber-800">
                🚒 16163 {lang === 'bn' ? 'ফায়ার' : 'Fire'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 font-bold text-[#0284C7]">
                💧 16162 {lang === 'bn' ? 'ওয়াসা' : 'WASA'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800">
                🩺 16263 {lang === 'bn' ? 'স্বাস্থ্য' : 'Health'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-cyan-200 bg-cyan-50 px-2.5 py-1 font-bold text-cyan-900">
                🌊 1090 {lang === 'bn' ? 'দুর্যোগ' : 'Disaster'}
              </span>
            </div>
          </div>

          {/* Covered Regions */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
              {lang === 'bn' ? 'সেবার আওতাভুক্ত বিভাগ ও জেলা' : 'Covered Regions & Divisions'}
            </h4>
            <p className="text-xs leading-relaxed text-slate-600 muted-text">
              {lang === 'bn'
                ? 'ঢাকা, সিলেট ও সুনামগঞ্জ, নোয়াখালী ও ফেনী, চট্টগ্রাম ও কুমিল্লা, কুড়িগ্রাম, সিরাজগঞ্জ, বরিশাল ও সাতক্ষীরা।'
                : 'Dhaka, Sylhet & Sunamganj, Noakhali & Feni, Chattogram & Cumilla, Kurigram, Sirajganj, Barishal & Satkhira.'}
            </p>
            <p className="mt-2.5 text-[11px] font-semibold text-slate-500 muted-text">
              Open-Meteo Weather • Google Maps • OpenStreetMap
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-slate-200 pt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 muted-text">
          <span className="font-semibold">
            &copy; {new Date().getFullYear()} Amar Alaka (আমার এলাকা) — Bangladesh Civic &amp; Climate Resilience
          </span>
          <span>
            {lang === 'bn'
              ? 'নাগরিক তথ্য, ভোট ও দুর্যোগ প্রস্তুতি পোর্টাল'
              : 'Public Civic Information & Disaster Preparedness Portal'}
          </span>
        </div>
      </div>
    </footer>
  );
}
