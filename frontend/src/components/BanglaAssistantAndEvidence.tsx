import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Database,
  MessageSquare,
  Mic,
  Send,
  Share2,
  ShieldCheck,
  Square,
  Volume2,
} from 'lucide-react';
import { assistantApi } from '../api';
import type { DashboardData, Lang } from '../types';

interface Props {
  lang: Lang;
  data: DashboardData;
}

interface ChatMessage {
  role: 'user' | 'bot';
  text: string;
  textEn?: string;
  sources?: string[];
}

export function BanglaAssistantAndEvidence({ lang, data }: Props) {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'bot',
      text:
        lang === 'bn'
          ? `আসসালামু আলাইকুম! আমি ${data.area.name_bn}-এর ক্লাইমেট ও কমিউনিটি অ্যাসিস্ট্যান্ট। এলাকার ঝুঁকি, খোলা ম্যানহোল বা কাছের আশ্রয়কেন্দ্র সম্পর্কে প্রশ্ন করুন।`
          : `Hello! I am the ${data.area.name_en} Climate & Community Assistant. Ask about area risk, open manholes, or nearest shelters.`,
      textEn: `Hello! I am the ${data.area.name_en} Climate & Community Assistant. Ask about area risk, open manholes, or nearest shelters.`,
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const askQuestion = async (qText: string) => {
    const trimmed = qText.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setQuestion('');
    setLoading(true);
    try {
      const res = await assistantApi(data.area.slug, trimmed, lang);
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: res.answer, textEn: res.answer_en, sources: res.sources },
      ]);
    } catch {
      const fallbackEn = `Offline cached summary: ${data.area.name_en} risk score is ${data.risk.score}/100.`;
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text:
            lang === 'bn'
              ? `অফলাইন মোডে সংরক্ষিত তথ্য: ${data.area.name_bn}-এ ঝুঁকি স্কোর ${data.risk.score}/100।`
              : fallbackEn,
          textEn: fallbackEn,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    interface BrowserSpeechRec {
      lang: string;
      interimResults: boolean;
      onresult: ((event: SpeechRecognitionEvent) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRec;
      webkitSpeechRecognition?: new () => BrowserSpeechRec;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      askQuestion(lang === 'bn' ? 'আমার এলাকায় ঝুঁকি কেন বেশি?' : 'Why is risk high?');
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
    recognition.interimResults = false;
    setListening(true);
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setListening(false);
      askQuestion(transcript);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const speakText = (msg: ChatMessage, idx: number) => {
    if (!('speechSynthesis' in window)) return;
    if (speakingIdx === idx) {
      window.speechSynthesis.cancel();
      setSpeakingIdx(null);
      return;
    }

    window.speechSynthesis.cancel();
    const voices = window.speechSynthesis.getVoices();
    const banglaVoice = voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith('bn') ||
        v.name.toLowerCase().includes('bengali') ||
        v.name.toLowerCase().includes('bangla')
    );

    const utter = new SpeechSynthesisUtterance();
    if (lang === 'bn' && banglaVoice) {
      utter.voice = banglaVoice;
      utter.lang = banglaVoice.lang;
      utter.text = msg.text;
    } else if (lang === 'bn' && msg.textEn) {
      // Fallback to English voice when Windows lacks a Bengali TTS pack
      const engVoice = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (engVoice) utter.voice = engVoice;
      utter.lang = 'en-US';
      utter.text = msg.textEn;
    } else {
      utter.lang = 'en-US';
      utter.text = msg.text;
    }

    utter.rate = 0.98;
    utter.onend = () => setSpeakingIdx(null);
    utter.onerror = () => setSpeakingIdx(null);
    setSpeakingIdx(idx);
    window.speechSynthesis.speak(utter);
  };

  const buildShareText = () => {
    const { area, risk, weather } = data;
    return `⚠️ Amar Alaka Alert — ${area.name_bn} (${area.name_en})
📊 Risk Score: ${risk.score}/100 (${risk.level.toUpperCase()})
🌧️ আগামী ১২ ঘণ্টায় বৃষ্টি: ${weather.next_12h_rain_mm} mm
🚨 সক্রিয় ঝুঁকি: জলাবদ্ধতা (${risk.counts.waterlogging}), খোলা ম্যানহোল (${risk.counts.open_manhole}), ভাঙা রাস্তা (${risk.counts.broken_road}), ময়লার স্তূপ (${risk.counts.garbage_pile})
🏥 কাছের আশ্রয়: ${data.shelters[0]?.name_bn || '999 Emergency'}
— আমার এলাকা (Amar Alaka)`;
  };

  const handleCopyAlert = async () => {
    await navigator.clipboard.writeText(buildShareText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const { evidence } = data.risk;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Voice-First Bangla Assistant */}
      <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-cyan-50 p-2.5 text-[#0891B2]">
                <MessageSquare className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {lang === 'bn'
                    ? 'ভয়েস-ফার্স্ট বাংলা ক্লাইমেট অ্যাসিস্ট্যান্ট'
                    : 'Voice-First Bangla Climate Assistant'}
                </h2>
                <p className="text-sm text-slate-600 muted-text">
                  {lang === 'bn'
                    ? 'লাইভ ডেটা ও রিপোর্টের ভিত্তিতে উত্তর, অডিও রিড-আউট ও WhatsApp অ্যালার্ট'
                    : 'Grounded answers from live weather & community pins + audio read-aloud'}
                </p>
              </div>
            </div>

            <button
              onClick={handleCopyAlert}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-300 bg-cyan-50 px-3.5 py-2 text-sm font-bold text-cyan-900 hover:bg-cyan-100 transition cursor-pointer"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Share2 className="h-4 w-4" />}
              <span>
                {copied
                  ? lang === 'bn'
                    ? 'কপি হয়েছে!'
                    : 'Copied!'
                  : lang === 'bn'
                    ? 'অ্যালার্ট কার্ড কপি'
                    : 'Share Alert Card'}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {[
              lang === 'bn' ? 'আমার এলাকায় ঝুঁকি কেন বেশি?' : 'Why is risk high?',
              lang === 'bn' ? 'খোলা ম্যানহোল কোথায় আছে?' : 'Any open manholes?',
              lang === 'bn' ? 'কাছের আশ্রয়কেন্দ্র কোথায়?' : 'Nearest shelters?',
            ].map((q) => (
              <button
                key={q}
                onClick={() => askQuestion(q)}
                className="rounded-full border border-slate-200 bg-[#F8FAFC] px-3.5 py-1.5 text-sm font-semibold text-slate-700 hover:border-[#0284C7] hover:text-[#0284C7] transition soft-panel cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="h-72 overflow-y-auto rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3 soft-panel">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-base leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#0284C7] text-white font-medium'
                      : 'bg-white border border-slate-200 text-slate-900 surface-card shadow-xs'
                  }`}
                >
                  <p className="font-normal">{m.text}</p>
                  {m.role === 'bot' && (
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <span className="text-xs font-medium text-slate-500 muted-text">
                        {m.sources ? `Source: ${m.sources.join(' • ')}` : ''}
                      </span>
                      <button
                        onClick={() => speakText(m, idx)}
                        title="Read Aloud"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
                      >
                        {speakingIdx === idx ? (
                          <>
                            <Square className="h-3.5 w-3.5 fill-current text-red-600" />
                            <span className="text-red-600">
                              {lang === 'bn' ? 'থামুন' : 'Stop'}
                            </span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-4 w-4" />
                            <span>{lang === 'bn' ? 'শুনুন (Audio)' : 'Listen'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-sm font-semibold text-slate-500 animate-pulse">
                {lang === 'bn' ? 'তথ্য বিশ্লেষণ করা হচ্ছে...' : 'Checking live data...'}
              </div>
            )}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion(question);
          }}
          className="mt-4 flex items-center gap-2.5"
        >
          <button
            type="button"
            onClick={handleVoiceInput}
            title="Voice Input"
            className={`rounded-xl border p-3 transition cursor-pointer ${
              listening
                ? 'border-red-400 bg-red-50 text-red-600 animate-pulse'
                : 'border-slate-200 bg-slate-50 text-[#0284C7] hover:bg-cyan-50'
            }`}
          >
            <Mic className="h-5 w-5" />
          </button>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'বাংলায় বা ইংরেজিতে প্রশ্ন লিখুন...'
                : 'Ask in Bangla or English...'
            }
            className="flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-base focus:border-[#0284C7] focus:outline-none soft-panel"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-5 py-3 text-sm font-bold text-white hover:bg-[#0369A1] transition cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>{lang === 'bn' ? 'জিজ্ঞেস করুন' : 'Ask'}</span>
          </button>
        </form>
      </div>

      {/* Evidence & Confidence Panel */}
      <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {lang === 'bn'
                    ? 'এভিডেন্স ও কনফিডেন্স প্যানেল'
                    : 'Evidence & Confidence Panel'}
                </h2>
                <p className="text-xs text-slate-500 muted-text">
                  {lang === 'bn'
                    ? 'সিস্টেম কোন তথ্যের ওপর ভিত্তি করে সিদ্ধান্ত নিয়েছে'
                    : 'Scientific transparency & data freshness audit'}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700 border border-emerald-200">
              {evidence.confidence_pct}% Conf.
            </span>
          </div>

          <div className="space-y-3 text-sm">
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 soft-panel">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <Database className="h-4 w-4 text-[#0284C7]" />
                <span>{lang === 'bn' ? 'আবহাওয়া ডেটা উৎস' : 'Weather Data Source'}</span>
              </div>
              <p className="mt-1 text-slate-600 muted-text">{evidence.weather_source}</p>
              <p className="mt-0.5 text-xs text-slate-400">
                Timestamp: {new Date(evidence.weather_timestamp).toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 soft-panel">
              <div className="font-bold text-slate-800">
                {lang === 'bn' ? 'কমিউনিটি গ্রাউন্ড-ট্রুথ' : 'Community Ground-Truth'}
              </div>
              <p className="mt-1 text-slate-600 muted-text">
                {evidence.community_reports_used}{' '}
                {lang === 'bn' ? 'টি সক্রিয় রিপোর্ট' : 'active reports'} •{' '}
                {evidence.community_verifications}{' '}
                {lang === 'bn' ? 'টি নাগরিক ভেরিফিকেশন' : 'citizen verifications'}
              </p>
            </div>

            {(evidence.uncertainty_warning_en || data.from_offline_cache) && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  {lang === 'bn'
                    ? evidence.uncertainty_warning_bn ||
                      'অফলাইন ক্যাশ থেকে পুরোনো তথ্য দেখানো হচ্ছে।'
                    : evidence.uncertainty_warning_en ||
                      'Showing cached offline report.'}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-cyan-300 bg-cyan-50/40 p-4 text-sm text-slate-800">
          <div className="flex items-center justify-between font-bold text-cyan-900 mb-2">
            <span>{lang === 'bn' ? 'শেয়ারযোগ্য অ্যালার্ট প্রিভিউ' : 'Shareable Alert Preview'}</span>
            <button onClick={handleCopyAlert} className="inline-flex items-center gap-1 text-xs text-[#0284C7] cursor-pointer">
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">
            {buildShareText()}
          </pre>
        </div>
      </div>
    </section>
  );
}
