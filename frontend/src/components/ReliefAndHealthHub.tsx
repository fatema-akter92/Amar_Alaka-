import { useState } from 'react';
import {
  Droplets,
  HeartPulse,
  PackagePlus,
  PhoneCall,
  Pill,
  Plus,
  Stethoscope,
} from 'lucide-react';
import { createReliefApi, pledgeReliefApi } from '../api';
import type { Area, Lang, ReliefItem } from '../types';

interface Props {
  lang: Lang;
  area: Area;
  items: ReliefItem[];
  onUpdated: () => Promise<void>;
}

const SYMPTOM_GUIDES = [
  {
    id: 'diarrhea',
    titleBn: 'ডায়রিয়া ও পানিবাহিত রোগ',
    titleEn: 'Waterborne Diarrhea & Dehydration',
    stepsBn: [
      'প্রতিবার পাতলা পায়খানার পর ১ প্যাকেট খাবার স্যালাইন (ORS) আধ লিটার ফোটানো পানিতে গুলে পান করুন।',
      'টিউবওয়েলের পানি ফুটিয়ে বা পানি বিশুদ্ধকরণ ট্যাবলেট দিয়ে পান করুন।',
      'রোগী নিস্তেজ হলে দ্রুত ১৬২৬৩ নম্বরে কল করুন বা কাছের হাসপাতালে নিন।',
    ],
    stepsEn: [
      'Drink 1 packet of ORS dissolved in 500ml boiled/purified water after each loose stool.',
      'Use boiled water or water purification tablets for all drinking and cooking.',
      'Call 16263 immediately if signs of severe dehydration appear.',
    ],
  },
  {
    id: 'dengue',
    titleBn: 'জমা পানিতে ডেঙ্গু ও উচ্চ জ্বর',
    titleEn: 'Dengue Fever & Post-Flood Mosquito Risk',
    stepsBn: [
      'জ্বরের জন্য শুধুমাত্র প্যারাসিটামল সেবন করুন; চিকিৎসকের পরামর্শ ছাড়া ব্যথার ওষুধ খাবেন না।',
      'প্রচুর তরল খাবার, ডাবের পানি ও স্যুপ পান করুন এবং মশারির নিচে থাকুন।',
      'বাড়ির ছাদ, টব বা ড্রেনের জমা পানি ৩ দিনের বেশি জমতে দেবেন না।',
    ],
    stepsEn: [
      'Take only Paracetamol for fever; avoid NSAIDs/painkillers without doctor advice.',
      'Drink plenty of fluids and rest under a mosquito net.',
      'Eliminate stagnant water in containers, rooftops, and yard drains.',
    ],
  },
  {
    id: 'electric',
    titleBn: 'বন্যার পানিতে বৈদ্যুতিক শক / সর্পাঘাত',
    titleEn: 'Electric Shock & Flood Rescue Safety',
    stepsBn: [
      'জমা পানিতে বৈদ্যুতিক খুঁটি বা ছেঁড়া তার দেখলে অন্তত ১০ ফুট দূরে থাকুন ও ৯৯৯-এ জানান।',
      'পানিতে নামার আগে বাড়ির মেইন সুইচ বন্ধ করুন।',
      'সাপে কাটলে ওঝা নয়—আক্রান্ত স্থান স্থির রেখে দ্রুত সরকারি হাসপাতালে নিন।',
    ],
    stepsEn: [
      'Stay 10ft clear of submerged electric poles or fallen wires; report to 999.',
      'Turn off the main household breaker if floodwater enters ground floors.',
      'For snakebites, keep the limb still and rush to a government hospital immediately.',
    ],
  },
];

export function ReliefAndHealthHub({ lang, area, items, onUpdated }: Props) {
  const [selectedSymptom, setSelectedSymptom] = useState(SYMPTOM_GUIDES[0].id);
  const [bloodFilter, setBloodFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [cat, setCat] = useState<ReliefItem['category']>('water');
  const [title, setTitle] = useState('');
  const [qty, setQty] = useState(100);
  const [unit, setUnit] = useState('packs');
  const [phone, setPhone] = useState('01711-000999');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const activeGuide =
    SYMPTOM_GUIDES.find((g) => g.id === selectedSymptom) || SYMPTOM_GUIDES[0];

  const handlePledge = async (id: number) => {
    setBusyId(id);
    try {
      await pledgeReliefApi(id, 10);
      await onUpdated();
    } finally {
      setBusyId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await createReliefApi({
        area_slug: area.slug,
        category: cat,
        title_en: title,
        title_bn: title,
        needed_qty: qty,
        unit,
        contact_phone: phone,
      });
      setTitle('');
      setShowAdd(false);
      await onUpdated();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Community Relief & Emergency Supply Pledger */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0891B2] p-2.5 text-white">
              <PackagePlus className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {lang === 'bn'
                  ? `${area.name_bn} — কমিউনিটি ত্রাণ ও জরুরি সহায়তা`
                  : `${area.name_en} — Community Relief & Supply Hub`}
              </h2>
              <p className="text-sm text-slate-600 muted-text">
                {lang === 'bn'
                  ? 'বিশুদ্ধ পানি, ORS, ওষুধ ও শুকনো খাবারের চাহিদা দেখুন এবং সরাসরি সহায়তা যোগ করুন'
                  : 'Track urgent flood supplies and pledge safe water, ORS, or dry food'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0369A1] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{lang === 'bn' ? 'ত্রাণের চাহিদা যোগ করুন' : 'Request Relief Supply'}</span>
          </button>
        </div>

        {showAdd && (
          <form
            onSubmit={handleCreate}
            className="mb-5 rounded-xl border border-cyan-200 bg-cyan-50/40 p-4 grid grid-cols-1 md:grid-cols-5 gap-3"
          >
            <select
              value={cat}
              onChange={(e) => setCat(e.target.value as ReliefItem['category'])}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold"
            >
              <option value="water">💧 Safe Water</option>
              <option value="medicine">💊 ORS & Medicine</option>
              <option value="food">🍞 Dry Food</option>
              <option value="rescue">🔦 Torch / Net / Boat</option>
            </select>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={lang === 'bn' ? 'কী প্রয়োজন লিখুন...' : 'Supply needed...'}
              className="md:col-span-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min={10}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm font-semibold"
              />
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone"
                className="w-28 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-lg bg-[#0891B2] px-3 py-2 text-xs font-bold text-white cursor-pointer"
              >
                {submitting ? '...' : lang === 'bn' ? 'পোস্ট' : 'Post'}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => {
            const pct = Math.min(100, Math.round((item.pledged_qty / Math.max(1, item.needed_qty)) * 100));
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 soft-panel flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-extrabold text-sky-900 uppercase">
                      {item.category === 'water' && <Droplets className="h-3.5 w-3.5" />}
                      {item.category === 'medicine' && <Pill className="h-3.5 w-3.5" />}
                      <span>{item.category}</span>
                    </span>
                    <span className="text-xs font-bold text-slate-600 muted-text">
                      📞 {item.contact_phone}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-slate-900">
                    {lang === 'bn' ? item.title_bn : item.title_en}
                  </h3>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-600 muted-text">
                      {item.pledged_qty} / {item.needed_qty} {item.unit}
                    </span>
                    <span className="text-[#0284C7]">{pct}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-[#0891B2]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <button
                    disabled={busyId === item.id || item.pledged_qty >= item.needed_qty}
                    onClick={() => handlePledge(item.id)}
                    className="mt-3 w-full rounded-xl bg-[#0891B2] py-2 text-xs font-bold text-white hover:bg-[#0E7490] disabled:opacity-50 cursor-pointer"
                  >
                    {item.pledged_qty >= item.needed_qty
                      ? lang === 'bn'
                        ? '✅ চাহিদা পূরণ হয়েছে'
                        : '✅ Goal Reached'
                      : lang === 'bn'
                        ? `+১০ ${item.unit} সহায়তা প্লেজ করুন`
                        : `+10 ${item.unit} Pledge Support`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Flood Health & First-Aid Triage Guide */}
      <section className="rounded-2xl border border-cyan-200 bg-white p-6 shadow-sm surface-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-rose-50 p-2.5 text-rose-600">
              <HeartPulse className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {lang === 'bn'
                  ? 'বন্যাকালীন স্বাস্থ্য ও প্রাথমিক চিকিৎসা সহায়তা'
                  : 'Flood Health & First-Aid Triage Guide'}
              </h2>
              <p className="text-sm text-slate-600 muted-text">
                {lang === 'bn'
                  ? 'পানিবাহিত রোগ, ডেঙ্গু ও জরুরি দুর্ঘটনায় তাৎক্ষণিক করণীয়'
                  : 'Immediate guidance for waterborne diseases, dengue & flood emergencies'}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-extrabold text-rose-800">
            <PhoneCall className="h-4 w-4" />
            <span>16263 (স্বাস্থ্য বাতায়ন) • 999</span>
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {SYMPTOM_GUIDES.map((g) => (
            <button
              key={g.id}
              onClick={() => setSelectedSymptom(g.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-bold transition cursor-pointer ${
                selectedSymptom === g.id
                  ? 'border-[#0284C7] bg-[#0284C7] text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Stethoscope className="h-4 w-4" />
              <span>{lang === 'bn' ? g.titleBn : g.titleEn}</span>
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 soft-panel">
          <h3 className="text-base font-extrabold text-slate-900 mb-3">
            {lang === 'bn' ? activeGuide.titleBn : activeGuide.titleEn}
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-700 muted-text">
            {(lang === 'bn' ? activeGuide.stepsBn : activeGuide.stepsEn).map((step, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0891B2] text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span className="pt-0.5 font-medium">{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Emergency Blood & Rescue Volunteer Directory */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {lang === 'bn'
                ? 'জরুরি রক্তদান ও রেসকিউ ভলান্টিয়ার ডিরেক্টরি'
                : 'Emergency Blood & Rescue Volunteer Directory'}
            </h2>
            <p className="text-sm text-slate-600 muted-text">
              {lang === 'bn'
                ? 'দুর্যোগকালীন রক্তের প্রয়োজনে বা বোট/অ্যাম্বুলেন্স সহায়তার জন্য স্বেচ্ছাসেবীদের সাথে যোগাযোগ করুন'
                : 'Connect with local blood donors & boat/ambulance rescue volunteers'}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['all', 'O+', 'A+', 'B+', 'AB+'].map((bg) => (
              <button
                key={bg}
                onClick={() => setBloodFilter(bg)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                  bloodFilter === bg
                    ? 'bg-[#0284C7] text-white border-[#0284C7]'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {bg === 'all' ? (lang === 'bn' ? 'সব গ্রুপ' : 'All') : bg}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: 'Tanvir Ahmed', group: 'O+', role: 'Blood Donor & Rescue Boat', phone: '01712-345678' },
            { name: 'Nusrat Jahan', group: 'A+', role: 'Red Crescent First-Aid Volunteer', phone: '01815-987654' },
            { name: 'Kamrul Islam', group: 'B+', role: 'Emergency Ambulance Coordinator', phone: '01911-445566' },
            { name: 'Mehedi Hasan', group: 'AB+', role: 'Student Relief & Water Delivery', phone: '01614-778899' },
            { name: 'Farhana Yasmin', group: 'O+', role: 'Community Medical Support', phone: '01722-112233' },
            { name: 'Sajidul Haque', group: 'A+', role: 'Local Boat & Shelter Guide', phone: '01552-667788' },
          ]
            .filter((v) => bloodFilter === 'all' || v.group === bloodFilter)
            .map((v) => (
              <div
                key={v.phone}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 soft-panel flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-red-100 px-2 py-0.5 text-xs font-extrabold text-red-800">
                      {v.group}
                    </span>
                    <span className="text-sm font-extrabold text-slate-900">{v.name}</span>
                  </div>
                  <p className="text-xs text-slate-600 muted-text mt-1">{v.role}</p>
                  <p className="text-xs font-bold text-[#0284C7] mt-1">📞 {v.phone}</p>
                </div>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
