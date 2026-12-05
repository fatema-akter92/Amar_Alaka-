import { Link } from 'react-router-dom';
import { Mail, MapPin, PhoneCall, ShieldAlert } from 'lucide-react';
import type { Lang } from '../types';

interface FooterProps {
  lang: Lang;
}

export function Footer({ lang }: FooterProps) {
  return (
    <footer className="mt-14 border-t border-slate-200 bg-white text-slate-700 surface-card">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand & Local Mission */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0891B2] text-white">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <span className="text-lg font-extrabold text-slate-900">
                {lang === 'bn' ? 'আমার এলাকা' : 'Amar Alaka'}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 muted-text">
              {lang === 'bn'
                ? 'বাংলাদেশের বন্যা ও জলাবদ্ধতা-প্রবণ অঞ্চল (ঢাকা, সিলেট, নোয়াখালী, ফেনী, চট্টগ্রাম, কুড়িগ্রাম, বরিশাল ও সাতক্ষীরা)-এর জলবায়ু ঝুঁকি ও নাগরিক নিরাপত্তার সমন্বিত প্ল্যাটফর্ম।'
                : 'A nationwide climate resilience network connecting citizens and local authorities across flood-prone regions of Bangladesh.'}
            </p>
            <div className="mt-3 flex items-center gap-2 text-sm text-slate-600 muted-text">
              <MapPin className="h-4 w-4 text-[#0284C7]" />
              <span>{lang === 'bn' ? 'বাংলাদেশ (২৩+ হটস্পট এলাকা)' : 'Bangladesh (23+ Climate Hotspots)'}</span>
            </div>
            <div className="mt-1.5 flex items-center gap-2 text-sm text-slate-600 muted-text">
              <Mail className="h-4 w-4 text-[#0284C7]" />
              <span>support@amarelaka.org</span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
              {lang === 'bn' ? 'দ্রুত নেভিগেশন' : 'Platform Sections'}
            </h4>
            <ul className="mt-3 space-y-2 text-sm font-semibold">
              <li>
                <Link to="/" className="text-slate-600 hover:text-[#0284C7] muted-text">
                  {lang === 'bn' ? 'এলাকার ড্যাশবোর্ড' : 'Area Risk Dashboard'}
                </Link>
              </li>
              <li>
                <Link to="/map" className="text-slate-600 hover:text-[#0284C7] muted-text">
                  {lang === 'bn' ? 'লাইভ ঝুঁকি ম্যাপ ও সেফ রুট' : 'Live Hazard Map & Shelters'}
                </Link>
              </li>
              <li>
                <Link to="/planner" className="text-slate-600 hover:text-[#0284C7] muted-text">
                  {lang === 'bn' ? 'সিমুলেটর ও অ্যাকশন প্ল্যানার' : 'Climate Simulator & Planner'}
                </Link>
              </li>
              <li>
                <Link to="/authority" className="text-slate-600 hover:text-[#0284C7] muted-text">
                  {lang === 'bn' ? 'ইউনিয়ন / ওয়ার্ড কর্তৃপক্ষ প্যানেল' : 'Ward Authority Action Center'}
                </Link>
              </li>
              <li>
                <Link to="/assistant" className="text-slate-600 hover:text-[#0284C7] muted-text">
                  {lang === 'bn' ? 'বাংলা ভয়েস AI ও জরুরি সেবা' : 'Bangla AI & Emergency Hub'}
                </Link>
              </li>
              <li>
                <Link to="/relief" className="text-slate-600 hover:text-[#0284C7] muted-text">
                  {lang === 'bn' ? 'ত্রাণ ও স্বাস্থ্য সহায়তা কেন্দ্র' : 'Community Relief & Health Hub'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Dhaka Emergency Hotlines */}
          <div>
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
              {lang === 'bn' ? 'বাংলাদেশ জরুরি হেল্পলাইন' : 'Bangladesh Emergency Hotlines'}
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex items-center gap-2 font-bold text-red-700">
                <PhoneCall className="h-4 w-4 shrink-0" />
                <span>999 — {lang === 'bn' ? 'জাতীয় জরুরি সেবা' : 'National Emergency'}</span>
              </li>
              <li className="text-slate-600 muted-text">
                <strong>16163</strong> — {lang === 'bn' ? 'ফায়ার সার্ভিস ও সিভিল ডিফেন্স' : 'Fire Service & Civil Defence'}
              </li>
              <li className="text-slate-600 muted-text">
                <strong>16162</strong> — {lang === 'bn' ? 'ঢাকা ওয়াসা (পানি ও ড্রেনেজ)' : 'Dhaka WASA (Drainage & Water)'}
              </li>
              <li className="text-slate-600 muted-text">
                <strong>16263</strong> — {lang === 'bn' ? 'স্বাস্থ্য বাতায়ন (২৪/৭)' : 'Health Line (24/7 Medical)'}
              </li>
              <li className="text-slate-600 muted-text">
                <strong>1090</strong> — {lang === 'bn' ? 'দুর্যোগ ও আবহাওয়া বার্তা' : 'Disaster & Weather IVR'}
              </li>
            </ul>
          </div>

          {/* Covered Zones & Data Attribution */}
          <div>
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
              {lang === 'bn' ? 'সেবার আওতাভুক্ত বিভাগ ও জেলা' : 'Covered Regions & Divisions'}
            </h4>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 muted-text">
              {lang === 'bn'
                ? 'ঢাকা (মিরপুর, উত্তরা, ধানমন্ডি, পুরান ঢাকা), সিলেট ও সুনামগঞ্জ, নোয়াখালী ও ফেনী, চট্টগ্রাম ও কুমিল্লা, কুড়িগ্রাম, সিরাজগঞ্জ, বরিশাল ও সাতক্ষীরা।'
                : 'Dhaka, Sylhet & Sunamganj, Noakhali & Feni, Chattogram & Cumilla, Kurigram, Sirajganj, Barishal & Satkhira.'}
            </p>
            <p className="mt-3 text-xs text-slate-500 muted-text">
              Data Sources: Open-Meteo API • OpenStreetMap • Wikimedia Commons
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 muted-text">
          <span>
            &copy; {new Date().getFullYear()} Amar Alaka (আমার এলাকা) — Dhaka Civic &amp; Climate Resilience Network
          </span>
          <span>
            {lang === 'bn'
              ? 'নাগরিক তথ্য ও দুর্যোগ প্রস্তুতি সহায়তা পোর্টাল'
              : 'Public Civic Information & Disaster Preparedness Portal'}
          </span>
        </div>
      </div>
    </footer>
  );
}
