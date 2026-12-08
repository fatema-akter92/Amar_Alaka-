import { useState } from 'react';
import {
  Anchor,
  CheckCircle2,
  FileCheck2,
  LifeBuoy,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  Users,
} from 'lucide-react';
import type { Area, Lang } from '../types';

interface Props {
  lang: Lang;
  area: Area;
}

interface AuditProject {
  id: number;
  titleBn: string;
  titleEn: string;
  budgetLakh: number;
  progressPct: number;
  contractor: string;
  deadline: string;
  approveVotes: number;
  flagVotes: number;
}

interface RescuePost {
  id: number;
  type: 'safe' | 'rescue';
  name: string;
  landmark: string;
  peopleCount: number;
  phone: string;
  timeAgo: string;
  responded: boolean;
}

export function CivicAuditAndRescueHub({ lang, area }: Props) {
  const shortBn = area.name_bn.split(',')[0];
  const shortEn = area.name_en.split(',')[0];

  const [projects, setProjects] = useState<AuditProject[]>([
    {
      id: 1,
      titleBn: `${shortBn} প্রধান ড্রেন ও কালভার্ট সংস্কার প্রকল্প`,
      titleEn: `${shortEn} Main Storm Drain & Culvert Desilting`,
      budgetLakh: 14.5,
      progressPct: 75,
      contractor: 'Ward Engineering Unit-04',
      deadline: '25 Dec 2026',
      approveVotes: 24,
      flagVotes: 3,
    },
    {
      id: 2,
      titleBn: `${shortBn} ঝুঁকিপূর্ণ ম্যানহোল স্ল্যাব প্রতিস্থাপন`,
      titleEn: `${shortEn} Critical Open Manhole RCC Cover Replacement`,
      budgetLakh: 4.2,
      progressPct: 90,
      contractor: 'City Maintenance Cell',
      deadline: '15 Dec 2026',
      approveVotes: 31,
      flagVotes: 1,
    },
    {
      id: 3,
      titleBn: `${shortBn} হাসপাতাল সংযোগ সড়ক ওয়াটার-প্রুফ প্যাচওয়ার্ক`,
      titleEn: `${shortEn} Hospital Link Road Emergency Resurfacing`,
      budgetLakh: 18.0,
      progressPct: 45,
      contractor: 'Metro Infrastructure Co.',
      deadline: '10 Jan 2027',
      approveVotes: 12,
      flagVotes: 6,
    },
  ]);

  const [posts, setPosts] = useState<RescuePost[]>([
    {
      id: 1,
      type: 'rescue',
      name: 'Mahmudul Hasan Family',
      landmark: `${shortEn} Mosque Lane (Ground Floor Flooded)`,
      peopleCount: 5,
      phone: '01711-889900',
      timeAgo: '12 mins ago',
      responded: false,
    },
    {
      id: 2,
      type: 'safe',
      name: 'Farhana Akter & Family',
      landmark: `${shortEn} Govt. School Shelter`,
      peopleCount: 4,
      phone: '01812-334455',
      timeAgo: '28 mins ago',
      responded: true,
    },
  ]);

  const [postType, setPostType] = useState<'rescue' | 'safe'>('rescue');
  const [personName, setPersonName] = useState('');
  const [landmark, setLandmark] = useState('');
  const [phone, setPhone] = useState('');
  const [peopleCount, setPeopleCount] = useState(3);

  const voteProject = (id: number, kind: 'approve' | 'flag') => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              approveVotes: kind === 'approve' ? p.approveVotes + 1 : p.approveVotes,
              flagVotes: kind === 'flag' ? p.flagVotes + 1 : p.flagVotes,
            }
          : p
      )
    );
  };

  const handleAddPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName.trim() || !landmark.trim()) return;
    setPosts((prev) => [
      {
        id: Date.now(),
        type: postType,
        name: personName,
        landmark,
        peopleCount,
        phone: phone || '999',
        timeAgo: 'Just now',
        responded: postType === 'safe',
      },
      ...prev,
    ]);
    setPersonName('');
    setLandmark('');
    setPhone('');
  };

  const toggleRespond = (id: number) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, responded: true } : p))
    );
  };

  return (
    <div className="space-y-8">
      {/* Part 1: Civic Budget & Work Transparency Audit */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0891B2] p-2.5 text-white">
              <FileCheck2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {lang === 'bn'
                  ? `${area.name_bn} — নাগরিক বাজেট ও উন্নয়ন কাজ ভোট`
                  : `${area.name_en} — Civic Budget & Work Citizen Vote`}
              </h2>
              <p className="text-sm text-slate-600 muted-text">
                {lang === 'bn'
                  ? 'এলাকার ড্রেন ও রাস্তা মেরামতে বরাদ্দকৃত বাজেট, কাজের অগ্রগতি দেখুন এবং কাজের মান নিয়ে ভোট দিন'
                  : 'Inspect public repair budgets, contractor progress & vote on work quality'}
              </p>
            </div>
          </div>
          <span className="rounded-full border border-cyan-200 bg-cyan-50 px-3.5 py-1 text-xs font-extrabold text-cyan-900">
            ৳36.7 Lakh Total Allocated
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 soft-panel flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-extrabold text-[#0284C7]">
                  <span>৳{p.budgetLakh} Lakh</span>
                  <span>Due: {p.deadline}</span>
                </div>
                <h3 className="mt-1.5 text-base font-bold text-slate-900">
                  {lang === 'bn' ? p.titleBn : p.titleEn}
                </h3>
                <p className="text-xs text-slate-600 muted-text mt-1">
                  🏛️ {p.contractor}
                </p>

                <div className="mt-3">
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>{lang === 'bn' ? 'কাজের অগ্রগতি' : 'Work Progress'}</span>
                    <span className="text-[#0891B2]">{p.progressPct}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-[#0891B2]"
                      style={{ width: `${p.progressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-slate-200 pt-3">
                <button
                  onClick={() => voteProject(p.id, 'approve')}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50 cursor-pointer"
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>{lang === 'bn' ? 'মানসম্মত' : 'Quality OK'} ({p.approveVotes})</span>
                </button>
                <button
                  onClick={() => voteProject(p.id, 'flag')}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <ThumbsDown className="h-3.5 w-3.5" />
                  <span>{lang === 'bn' ? 'অভিযোগ' : 'Flag'} ({p.flagVotes})</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Part 2: Family Safety Check-in & Emergency Boat Rescue */}
      <section className="rounded-2xl border border-cyan-200 bg-white p-6 shadow-sm surface-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-rose-50 p-2.5 text-rose-600">
              <LifeBuoy className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {lang === 'bn'
                  ? 'পরিবার সেফটি চেক-ইন ও জরুরি বোট/রেসকিউ রিকোয়েস্ট'
                  : 'Family Safety Check-in & Emergency Boat Rescue'}
              </h2>
              <p className="text-sm text-slate-600 muted-text">
                {lang === 'bn'
                  ? 'বন্যার সময় আটকে পড়লে বোট/উদ্ধার সহায়তা চান অথবা "আমি নিরাপদ আছি" স্ট্যাটাস দিন'
                  : 'Request emergency boat rescue or post an "I am Safe" check-in for family'}
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleAddPost}
          className="mb-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 soft-panel grid grid-cols-1 md:grid-cols-6 gap-3"
        >
          <select
            value={postType}
            onChange={(e) => setPostType(e.target.value as 'rescue' | 'safe')}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold"
          >
            <option value="rescue">🚤 {lang === 'bn' ? 'রেসকিউ / বোট প্রয়োজন' : 'Need Boat / Rescue'}</option>
            <option value="safe">✅ {lang === 'bn' ? 'আমি নিরাপদ আছি' : "I'm Safe Check-in"}</option>
          </select>

          <input
            type="text"
            required
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
            placeholder={lang === 'bn' ? 'নাম / পরিবার' : 'Name / Family'}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          />

          <input
            type="text"
            required
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
            placeholder={lang === 'bn' ? 'সঠিক ঠিকানা / আশ্রয়' : 'Exact Landmark / Shelter'}
            className="md:col-span-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          />

          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              max={50}
              value={peopleCount}
              onChange={(e) => setPeopleCount(Number(e.target.value))}
              title="People Count"
              className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm font-bold"
            />
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone"
              className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-gradient-to-r from-[#0284C7] to-[#0891B2] px-4 py-2 text-sm font-bold text-white hover:opacity-95 cursor-pointer"
          >
            {lang === 'bn' ? 'পোস্ট করুন' : 'Submit'}
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {posts.map((p) => (
            <div
              key={p.id}
              className={`rounded-xl border p-4 flex items-center justify-between gap-3 ${
                p.type === 'rescue'
                  ? 'border-red-200 bg-red-50/50'
                  : 'border-emerald-200 bg-emerald-50/50'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                      p.type === 'rescue'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {p.type === 'rescue' ? (
                      <>
                        <Anchor className="h-3.5 w-3.5" />
                        <span>{lang === 'bn' ? 'জরুরি রেসকিউ' : 'NEED RESCUE'}</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>{lang === 'bn' ? 'নিরাপদ আছেন' : 'SAFE CHECK-IN'}</span>
                      </>
                    )}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 muted-text">
                    {p.timeAgo}
                  </span>
                </div>
                <h4 className="mt-1.5 text-base font-extrabold text-slate-900">{p.name}</h4>
                <p className="text-sm text-slate-700 muted-text">📍 {p.landmark}</p>
                <p className="text-xs font-bold text-slate-600 mt-1 flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-[#0284C7]" /> {p.peopleCount} people
                  </span>
                  <span>📞 {p.phone}</span>
                </p>
              </div>

              {p.type === 'rescue' && (
                <button
                  disabled={p.responded}
                  onClick={() => toggleRespond(p.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    p.responded
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-red-600 text-white hover:bg-red-700'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {p.responded
                      ? lang === 'bn'
                        ? 'রেসকিউ টিম রওনা হয়েছে'
                        : 'Team En Route'
                      : lang === 'bn'
                        ? 'সাহায্য পাঠান'
                        : 'Respond'}
                  </span>
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Part 3: Informative Citizen Accountability & Rescue Protocol */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card">
        <div className="mb-4">
          <h2 className="text-xl font-extrabold text-slate-900">
            {lang === 'bn'
              ? 'নাগরিক ভোট, জবাবদিহিতা ও জরুরি রেসকিউ প্রোটোকল'
              : 'Citizen Voting, Accountability & Emergency Rescue Protocol'}
          </h2>
          <p className="text-sm text-slate-600 muted-text">
            {lang === 'bn'
              ? 'আপনার ভোট ও তথ্য কীভাবে এলাকার উন্নয়ন ও মানুষের প্রাণ বাঁচাতে সাহায্য করে'
              : 'How your citizen votes and rescue updates drive real transparency and fast response'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-4 soft-panel">
            <h3 className="font-extrabold text-[#0284C7]">
              {lang === 'bn' ? '১. নাগরিক ভোটের গুরুত্ব' : '1. Why Citizen Voting Matters'}
            </h3>
            <p className="mt-1.5 text-slate-700 muted-text leading-relaxed">
              {lang === 'bn'
                ? 'কন্ট্রাক্টরের কাজে অনিয়ম বা নিম্নমানের সামগ্রী দেখলে "অভিযোগ" ভোট দিন—বেশি অভিযোগ এলে ওয়ার্ড কর্তৃপক্ষ সরাসরি প্রকল্পটি পুনরায় যাচাই করে।'
                : 'Flagging poor repair quality alerts ward authorities to inspect contractors before releasing final funds.'}
            </p>
          </div>

          <div className="rounded-xl border border-cyan-200 bg-cyan-50/40 p-4 soft-panel">
            <h3 className="font-extrabold text-[#0891B2]">
              {lang === 'bn' ? '২. দ্রুত বোট ও রেসকিউ সমন্বয়' : '2. Fast Boat & Rescue Dispatch'}
            </h3>
            <p className="mt-1.5 text-slate-700 muted-text leading-relaxed">
              {lang === 'bn'
                ? 'আটকে পড়া পরিবারের সদস্য সংখ্যা ও ল্যান্ডমার্ক দিলে স্বেচ্ছাসেবী, ফায়ার সার্ভিস (১৬১৬৩) ও রেড ক্রিসেন্ট টিম দ্রুত লোকেশন খুঁজে পায়।'
                : 'Sharing exact landmarks and headcounts helps local boat teams, Fire Service (16163) & volunteers reach you faster.'}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 soft-panel">
            <h3 className="font-extrabold text-emerald-700">
              {lang === 'bn' ? '৩. নিরাপদ আশ্রয় ও জরুরি নম্বর' : '3. Shelter & Emergency Numbers'}
            </h3>
            <p className="mt-1.5 text-slate-700 muted-text leading-relaxed">
              {lang === 'bn'
                ? 'নিরাপদ আশ্রয়ে পৌঁছে "আমি নিরাপদ আছি" চেক-ইন দিলে পরিবার দুশ্চিন্তামুক্ত থাকে। যেকোনো জীবনঝুঁকিতে ৯৯৯ বা ১০৯০-এ কল করুন।'
                : 'Posting "I am Safe" reassures relatives. Call 999 (National Emergency) or 1090 (Disaster Alert) anytime.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
