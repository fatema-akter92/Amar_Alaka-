import { useState } from 'react';
import { Building2, Camera, Lock, Mail, MapPin, User, Users, X } from 'lucide-react';
import { createReportApi, loginApi, registerApi } from '../api';
import { INITIAL_AREAS } from '../fallbackData';
import type { Area, AuthUser, HazardCategory, HazardReport, Lang, UserRole } from '../types';

const DEFAULT_CATEGORY_PHOTO: Record<HazardCategory, string> = {
  waterlogging: '/images/flood-dhaka-1.jpg',
  open_manhole: '/images/drain-bd.jpg',
  broken_road: '/images/road-broken-1.jpg',
  garbage_pile: '/images/garbage-dhaka.jpg',
};

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 800;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

interface AuthModalProps {
  lang: Lang;
  areas?: Area[];
  onClose: () => void;
  onSuccess: (token: string, user: AuthUser) => void;
}

const REGION_OPTIONS: Array<{ value: string; labelBn: string; labelEn: string }> = [
  { value: 'Dhaka', labelBn: 'ঢাকা বিভাগ (Dhaka)', labelEn: 'Dhaka Division' },
  { value: 'Sylhet Division', labelBn: 'সিলেট ও সুনামগঞ্জ (Sylhet & Sunamganj)', labelEn: 'Sylhet & Sunamganj' },
  { value: 'Noakhali & Feni', labelBn: 'নোয়াখালী ও ফেনী (Noakhali & Feni)', labelEn: 'Noakhali & Feni' },
  { value: 'Chattogram & Cumilla', labelBn: 'চট্টগ্রাম ও কুমিল্লা (Chattogram & Cumilla)', labelEn: 'Chattogram & Cumilla' },
  { value: 'Northern & Coastal', labelBn: 'কুড়িগ্রাম, সিরাজগঞ্জ, বরিশাল ও সাতক্ষীরা', labelEn: 'Kurigram, Sirajganj, Barishal & Satkhira' },
  { value: 'All Bangladesh', labelBn: 'সমগ্র বাংলাদেশ (All Bangladesh)', labelEn: 'All Bangladesh' },
];

export function AuthModal({ lang, areas = INITIAL_AREAS, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<UserRole>('resident');
  const [selectedRegion, setSelectedRegion] = useState('Dhaka');
  const [assignedZone, setAssignedZone] = useState('Mirpur-10 Circle, Dhaka');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await loginApi(email, password)
          : await registerApi(name, email, password, role, assignedZone);
      onSuccess(res.token, res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl surface-card max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-extrabold text-slate-900">
            {mode === 'login'
              ? lang === 'bn'
                ? 'আমার এলাকা — লগইন'
                : 'Sign In to Amar Alaka'
              : lang === 'bn'
                ? 'নতুন অ্যাকাউন্ট তৈরি করুন'
                : 'Create New Account'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <button
            type="button"
            onClick={() => setRole('resident')}
            className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 px-3 text-sm font-bold transition cursor-pointer ${
              role === 'resident'
                ? 'border-[#0284C7] bg-sky-50 text-[#0284C7]'
                : 'border-slate-200 bg-slate-50 text-slate-600'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>{lang === 'bn' ? 'এলাকাবাসী' : 'Resident'}</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('authority')}
            className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 px-3 text-sm font-bold transition cursor-pointer ${
              role === 'authority'
                ? 'border-[#0891B2] bg-cyan-50 text-[#0891B2]'
                : 'border-slate-200 bg-slate-50 text-slate-600'
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span>{lang === 'bn' ? 'ইউনিয়ন / ওয়ার্ড কর্তৃপক্ষ' : 'Ward Authority'}</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  {role === 'authority'
                    ? lang === 'bn'
                      ? 'কর্মকর্তা / ওয়ার্ড অফিসের নাম'
                      : 'Authority / Office Name'
                    : lang === 'bn'
                      ? 'আপনার পূর্ণ নাম'
                      : 'Full Name'}
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5">
                  <User className="h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={role === 'authority' ? 'e.g. Ward 14 Councilor Office' : 'e.g. Tariq Hasan'}
                    className="w-full bg-transparent text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  {lang === 'bn' ? 'বিভাগ / জেলা (Region / District)' : 'Region / District'}
                </label>
                <select
                  value={selectedRegion}
                  onChange={(e) => {
                    const nextRegion = e.target.value;
                    setSelectedRegion(nextRegion);
                    if (nextRegion === 'All Bangladesh') {
                      setAssignedZone('All Bangladesh');
                    } else {
                      const matching = areas.filter((a) => a.parent_zone === nextRegion);
                      setAssignedZone(matching[0]?.name_en || nextRegion);
                    }
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-semibold"
                >
                  {REGION_OPTIONS.map((reg) => (
                    <option key={reg.value} value={reg.value}>
                      {lang === 'bn' ? reg.labelBn : reg.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  {lang === 'bn' ? 'দায়িত্বপ্রাপ্ত এলাকা / জোন' : 'Assigned Area / Zone'}
                </label>
                <select
                  value={assignedZone}
                  onChange={(e) => setAssignedZone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-semibold"
                >
                  {selectedRegion === 'All Bangladesh' ? (
                    <option value="All Bangladesh">
                      {lang === 'bn' ? 'সমগ্র বাংলাদেশ (২৩টি এলাকা)' : 'All Bangladesh (23 Areas)'}
                    </option>
                  ) : (
                    <>
                      {areas
                        .filter((a) => a.parent_zone === selectedRegion)
                        .map((area) => (
                          <option key={area.slug} value={area.name_en}>
                            {lang === 'bn' ? `${area.name_bn} (${area.name_en})` : area.name_en}
                          </option>
                        ))}
                      <option value={selectedRegion}>
                        {lang === 'bn' ? `সমগ্র ${selectedRegion} অঞ্চল` : `All of ${selectedRegion}`}
                      </option>
                    </>
                  )}
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {lang === 'bn' ? 'ইমেইল (User ID)' : 'Email (User ID)'}
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5">
              <Mail className="h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5">
              <Lock className="h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0891B2] py-3 text-base font-bold text-white shadow-sm hover:opacity-95 cursor-pointer"
          >
            {loading
              ? '...'
              : mode === 'login'
                ? lang === 'bn'
                  ? 'লগইন করুন'
                  : 'Login'
                : lang === 'bn'
                  ? 'অ্যাকাউন্ট তৈরি করুন'
                  : 'Create Account'}
          </button>
        </form>

        <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-200 pt-3.5">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
            className="text-center text-sm font-bold text-[#0284C7] hover:underline cursor-pointer"
          >
            {mode === 'login'
              ? lang === 'bn'
                ? 'নতুন ইউজার? এখানে অ্যাকাউন্ট খুলুন'
                : "Don't have an account? Sign Up"
              : lang === 'bn'
                ? 'আগেই অ্যাকাউন্ট আছে? লগইন করুন'
                : 'Already registered? Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface ReportModalProps {
  lang: Lang;
  area: Area;
  onClose: () => void;
  onCreated: (report: HazardReport) => void;
}

export function ReportModal({ lang, area, onClose, onCreated }: ReportModalProps) {
  const [category, setCategory] = useState<HazardCategory>('waterlogging');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'critical'>('critical');
  const [waterDepth, setWaterDepth] = useState<'none' | 'ankle' | 'knee' | 'waist'>('knee');
  const [title, setTitle] = useState('');
  const [landmark, setLandmark] = useState('');
  const [description, setDescription] = useState('');
  const [uploadedPhoto, setUploadedPhoto] = useState<string>('');
  const [photoName, setPhotoName] = useState<string>('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const compressed = await compressImageToDataUrl(file);
      setUploadedPhoto(compressed);
      setPhotoName(file.name);
    } catch {
      setError('Could not process image. Try a smaller photo.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const lat = Number((area.lat + (Math.random() - 0.5) * 0.004).toFixed(6));
    const lon = Number((area.lon + (Math.random() - 0.5) * 0.004).toFixed(6));

    try {
      const created = await createReportApi({
        area_slug: area.slug,
        category,
        severity,
        water_depth: category === 'waterlogging' ? waterDepth : 'none',
        title_en: title,
        title_bn: title,
        description_en: description || landmark,
        description_bn: description || landmark,
        landmark,
        lat,
        lon,
        photo_url: uploadedPhoto || DEFAULT_CATEGORY_PHOTO[category],
      });
      onCreated(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl surface-card max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">
              {lang === 'bn' ? 'নতুন বিপদ রিপোর্ট করুন' : 'Report Local Hazard'}
            </h3>
            <p className="text-sm text-slate-500 muted-text">
              📍 {lang === 'bn' ? area.name_bn : area.name_en} ({area.parent_zone})
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold mb-1">
                {lang === 'bn' ? 'সমস্যার ধরন' : 'Hazard Category'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as HazardCategory)}
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm font-semibold"
              >
                <option value="waterlogging">🌊 বর্ষায় জলাবদ্ধতা</option>
                <option value="open_manhole">⚠️ খোলা ম্যানহোল</option>
                <option value="broken_road">🚧 ভাঙা রাস্তা</option>
                <option value="garbage_pile">🗑️ ময়লার স্তূপ</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">
                {lang === 'bn' ? 'ঝুঁকির মাত্রা' : 'Severity'}
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as 'low' | 'medium' | 'critical')}
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm font-semibold"
              >
                <option value="critical">Critical (জরুরি)</option>
                <option value="medium">Medium (মাঝারি)</option>
                <option value="low">Low (হালকা)</option>
              </select>
            </div>
          </div>

          {category === 'waterlogging' && (
            <div>
              <label className="block text-sm font-semibold mb-1">
                {lang === 'bn' ? 'পানির উচ্চতা (Water Depth)' : 'Water Depth'}
              </label>
              <select
                value={waterDepth}
                onChange={(e) =>
                  setWaterDepth(e.target.value as 'none' | 'ankle' | 'knee' | 'waist')
                }
                className="w-full rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-sm font-semibold text-blue-900"
              >
                <option value="ankle">গোড়ালি সমান পানি (Ankle Deep)</option>
                <option value="knee">হাঁটু সমান পানি (Knee Deep)</option>
                <option value="waist">কোমর সমান পানি (Waist Deep)</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold mb-1">
              {lang === 'bn' ? 'শিরোনাম' : 'Short Title'}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'যেমন: গলির মুখে খোলা ম্যানহোল'
                  : 'e.g. Open manhole near main lane'
              }
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              {lang === 'bn' ? 'সঠিক অবস্থান / ল্যান্ডমার্ক' : 'Exact Landmark'}
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5">
              <MapPin className="h-4 w-4 text-[#0284C7]" />
              <input
                type="text"
                required
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g. Metro Pillar 285 / Mosque Gate"
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              {lang === 'bn' ? 'বিস্তারিত (ঐচ্ছিক)' : 'Details (Optional)'}
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe water depth, traffic block, or urgent danger..."
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm"
            />
          </div>

          {/* Direct Phone Camera / Gallery Photo Upload */}
          <div>
            <label className="block text-sm font-semibold mb-1.5">
              {lang === 'bn'
                ? 'ফোন / ক্যামেরা থেকে সরাসরি ছবি তুলুন বা আপলোড করুন'
                : 'Take Photo or Upload from Phone / Gallery'}
            </label>
            <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-cyan-300 bg-cyan-50/50 p-4 text-center cursor-pointer hover:bg-cyan-50 transition">
              <Camera className="h-6 w-6 text-[#0284C7]" />
              <span className="text-sm font-bold text-[#0284C7]">
                {photoName
                  ? `✅ ${photoName}`
                  : lang === 'bn'
                    ? 'ছবি তুলতে বা গ্যালারি থেকে নিতে এখানে ট্যাপ করুন'
                    : 'Tap here to capture photo or choose from device'}
              </span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            {uploadedPhoto && (
              <img
                src={uploadedPhoto}
                alt="Preview"
                className="mt-2.5 h-32 w-full rounded-xl object-cover border border-slate-200"
              />
            )}
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0891B2] py-3 text-base font-bold text-white shadow-sm hover:opacity-95 cursor-pointer"
          >
            {submitting
              ? '...'
              : lang === 'bn'
                ? 'ম্যাপে রিপোর্ট প্রকাশ করুন'
                : 'Publish Report to Map'}
          </button>
        </form>
      </div>
    </div>
  );
}
