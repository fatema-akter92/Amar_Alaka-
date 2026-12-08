import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Construction,
  Droplets,
  ExternalLink,
  Globe,
  Layers,
  Navigation,
  ThumbsUp,
  Trash2,
  Waves,
} from 'lucide-react';
import type { Area, HazardCategory, HazardReport, Lang, Shelter } from '../types';

interface RiskMapProps {
  lang: Lang;
  area: Area;
  reports: HazardReport[];
  shelters: Shelter[];
  riskScore: number;
  onVote: (reportId: number, vote: 'still_there' | 'resolved') => Promise<void>;
}

const CATEGORY_META: Record<
  HazardCategory,
  { color: string; bg: string; labelEn: string; labelBn: string }
> = {
  waterlogging: {
    color: '#2563EB',
    bg: 'bg-blue-50 text-blue-800 border-blue-200',
    labelEn: 'Waterlogging / Flood',
    labelBn: 'বন্যা / জলাবদ্ধতা',
  },
  open_manhole: {
    color: '#DC2626',
    bg: 'bg-red-50 text-red-800 border-red-200',
    labelEn: 'Open Manhole / Drain',
    labelBn: 'খোলা ম্যানহোল / ড্রেন',
  },
  broken_road: {
    color: '#D97706',
    bg: 'bg-amber-50 text-amber-800 border-amber-200',
    labelEn: 'Broken Road',
    labelBn: 'ভাঙা রাস্তা',
  },
  garbage_pile: {
    color: '#7C3AED',
    bg: 'bg-violet-50 text-violet-800 border-violet-200',
    labelEn: 'Clogged Drain / Waste',
    labelBn: 'ড্রেন ব্লক / ময়লা',
  },
};

export function RiskMap({
  lang,
  area,
  reports,
  shelters,
  riskScore,
  onVote,
}: RiskMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Record<number, L.CircleMarker>>({});

  const [filterCat, setFilterCat] = useState<'all' | HazardCategory>('all');
  const [showShelters, setShowShelters] = useState(true);
  const [showDrainage, setShowDrainage] = useState(true);
  const [mapMode, setMapMode] = useState<'interactive' | 'satellite' | 'terrain'>('interactive');
  const [votingId, setVotingId] = useState<number | null>(null);

  const filteredReports =
    filterCat === 'all' ? reports : reports.filter((r) => r.category === filterCat);

  const criticalManholes = reports.filter(
    (r) => r.category === 'open_manhole' && r.status === 'active'
  );

  // Initialize interactive map cleanly
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        attributionControl: false,
      }).setView([area.lat, area.lon], 14);

      const tileUrl =
        mapMode === 'satellite'
          ? 'https://mt{s}.google.com/vt/lyrs=y&hl=bn&x={x}&y={y}&z={z}'
          : mapMode === 'terrain'
            ? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
            : 'https://mt{s}.google.com/vt/lyrs=m&hl=bn&x={x}&y={y}&z={z}';

      const options: L.TileLayerOptions =
        mapMode === 'terrain'
          ? { maxZoom: 19 }
          : { maxZoom: 20, subdomains: ['0', '1', '2', '3'] };

      const layer = L.tileLayer(tileUrl, options);
      layer.on('tileerror', () => {
        if (mapMode === 'interactive' && tileLayerRef.current === layer) {
          map.removeLayer(layer);
          tileLayerRef.current = L.tileLayer(
            'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            { maxZoom: 19 }
          ).addTo(map);
        }
      });
      tileLayerRef.current = layer.addTo(map);
      layerGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;

      setTimeout(() => map.invalidateSize(), 200);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        tileLayerRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, [mapMode]);

  // Update markers, drainage canals & view when area or filters change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    map.setView([area.lat, area.lon], 15, { animate: true });
    setTimeout(() => map.invalidateSize(), 150);
    group.clearLayers();
    markersByIdRef.current = {};

    const zoneColor =
      riskScore >= 70 ? '#DC2626' : riskScore >= 42 ? '#D97706' : '#059669';
    L.circle([area.lat, area.lon], {
      radius: 500,
      color: zoneColor,
      fillColor: zoneColor,
      fillOpacity: 0.08,
      weight: 1.5,
      dashArray: '5,5',
    }).addTo(group);

    if (showDrainage) {
      const mainDrainPath: L.LatLngExpression[] = [
        [area.lat - 0.0032, area.lon - 0.0028],
        [area.lat - 0.0006, area.lon - 0.0012],
        [area.lat + 0.0004, area.lon + 0.0002],
        [area.lat + 0.0028, area.lon + 0.0029],
      ];
      L.polyline(mainDrainPath, {
        color: '#0891B2',
        weight: 5,
        opacity: 0.88,
      })
        .bindPopup(
          `<b>💧 Primary Drainage Canal / Khal</b><br/>Capacity Score: ${area.drainage_score}/100`
        )
        .addTo(group);

      const cloggedReports = reports.filter(
        (r) =>
          (r.category === 'garbage_pile' || r.category === 'waterlogging') &&
          r.status === 'active'
      );
      cloggedReports.forEach((cr) => {
        L.polyline(
          [
            [cr.lat, cr.lon],
            [area.lat + 0.0004, area.lon + 0.0002],
          ],
          {
            color: '#DC2626',
            weight: 3,
            dashArray: '6, 6',
            opacity: 0.85,
          }
        )
          .bindPopup(`<b>⚠️ Blocked Drain Tributary</b><br/>${cr.landmark}`)
          .addTo(group);
      });
    }

    filteredReports.forEach((r) => {
      const meta = CATEGORY_META[r.category];
      const marker = L.circleMarker([r.lat, r.lon], {
        radius: r.category === 'open_manhole' ? 11 : 9,
        color: '#ffffff',
        weight: 2.5,
        fillColor: r.status === 'resolved' ? '#059669' : meta.color,
        fillOpacity: 0.94,
      });

      const title = lang === 'bn' ? r.title_bn : r.title_en;
      const catLabel = lang === 'bn' ? meta.labelBn : meta.labelEn;
      const gmapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${r.landmark}, ${area.name_en}, Bangladesh`
      )}`;
      marker.bindPopup(`
        <div style="min-width:230px;font-family:inherit;">
          <div style="font-size:11px;font-weight:700;color:${meta.color};text-transform:uppercase;margin-bottom:3px;">
            ${catLabel} ${r.status === 'resolved' ? '• RESOLVED' : ''}
          </div>
          <div style="font-weight:700;font-size:14px;margin-bottom:4px;">${title}</div>
          <div style="font-size:12px;color:#475569;margin-bottom:6px;">📍 ${r.landmark}</div>
          ${
            r.photo_url
              ? `<img src="${r.photo_url}" alt="${title}" style="width:100%;height:105px;object-fit:cover;border-radius:8px;margin-bottom:6px;" />`
              : ''
          }
          <div style="font-size:12px;color:#334155;margin-bottom:6px;">
            👍 Still There: <b>${r.still_there_count}</b> &nbsp;|&nbsp; ✅ Resolved: <b>${r.resolved_count}</b>
          </div>
          <a href="${gmapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;font-size:12px;font-weight:700;color:#0284C7;text-decoration:none;">
            🗺️ Google Maps-এ দেখুন →
          </a>
        </div>
      `);
      marker.addTo(group);
      markersByIdRef.current[r.id] = marker;
    });

    if (showShelters) {
      shelters.forEach((s) => {
        const shelterMarker = L.circleMarker([s.lat, s.lon], {
          radius: 9,
          color: '#0F766E',
          weight: 2.5,
          fillColor: '#14B8A6',
          fillOpacity: 0.92,
        });
        const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}&travelmode=walking`;
        shelterMarker.bindPopup(`
          <div style="min-width:210px;">
            <div style="font-size:11px;font-weight:700;color:#0F766E;">🏥 SAFE SHELTER</div>
            <div style="font-weight:700;font-size:14px;margin:3px 0;">${lang === 'bn' ? s.name_bn : s.name_en}</div>
            <div style="font-size:12px;color:#475569;margin-bottom:6px;">Capacity: ${s.capacity} • 📞 ${s.phone}</div>
            <a href="${dirUrl}" target="_blank" rel="noopener noreferrer" style="font-size:12px;font-weight:700;color:#0284C7;text-decoration:none;">
              🧭 Google Maps Directions →
            </a>
          </div>
        `);
        shelterMarker.addTo(group);
      });
    }
  }, [area, filteredReports, reports, shelters, showShelters, showDrainage, riskScore, lang, mapMode]);

  const handleVote = async (id: number, vote: 'still_there' | 'resolved') => {
    setVotingId(id);
    try {
      await onVote(id, vote);
    } finally {
      setVotingId(null);
    }
  };

  const focusReportOnMap = (r: HazardReport) => {
    const map = mapInstanceRef.current;
    const marker = markersByIdRef.current[r.id];
    if (map) {
      map.flyTo([r.lat, r.lon], 17, { duration: 0.7 });
      if (marker) {
        setTimeout(() => marker.openPopup(), 350);
      }
    }
  };

  const locateMyGps = () => {
    if (!navigator.geolocation || !mapInstanceRef.current) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      const map = mapInstanceRef.current;
      if (!map) return;
      map.flyTo([latitude, longitude], 16, { duration: 0.8 });
      L.circleMarker([latitude, longitude], {
        radius: 10,
        color: '#ffffff',
        weight: 3,
        fillColor: '#0284C7',
        fillOpacity: 1,
      })
        .addTo(map)
        .bindPopup('📍 Your Current Location')
        .openPopup();
    });
  };

  const areaGoogleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${area.name_en}, Bangladesh`
  )}`;

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm surface-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {lang === 'bn'
                ? `${area.name_bn} — লাইভ ঝুঁকি, ড্রেনেজ ও গুগল ম্যাপ`
                : `${area.name_en} — Live Risk, Drainage & Google Maps`}
            </h2>
            <p className="text-sm text-slate-600 muted-text">
              {lang === 'bn'
                ? 'ড্রেনেজ খাল, বন্যা/জলাবদ্ধতা, খোলা ম্যানহোল ও API Key ছাড়াই লাইভ Google Maps দেখুন'
                : 'Switch between Interactive Hazard Map, Satellite & Keyless Live Google Maps'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                onClick={() => setMapMode('interactive')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  mapMode === 'interactive'
                    ? 'bg-[#0284C7] text-white'
                    : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                {lang === 'bn' ? 'হ্যাজার্ড ম্যাপ' : 'Hazard Map'}
              </button>
              <button
                onClick={() => setMapMode('satellite')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  mapMode === 'satellite'
                    ? 'bg-[#0284C7] text-white'
                    : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>{lang === 'bn' ? 'স্যাটেলাইট' : 'Satellite'}</span>
              </button>
              <button
                onClick={() => setMapMode('terrain')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  mapMode === 'terrain'
                    ? 'bg-[#0891B2] text-white'
                    : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{lang === 'bn' ? 'ওপেনস্ট্রিট' : 'OSM Map'}</span>
              </button>
            </div>

            <button
              onClick={() => setShowDrainage((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                showDrainage
                  ? 'border-cyan-300 bg-cyan-50 text-cyan-900'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              <Waves className="h-4 w-4 text-[#0891B2]" />
              <span>{lang === 'bn' ? 'ড্রেনেজ খাল' : 'Drainage'}</span>
            </button>

            <button
              onClick={() => setShowShelters((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                showShelters
                  ? 'border-teal-300 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              <Building2 className="h-4 w-4" />
              <span>
                {lang === 'bn'
                  ? `আশ্রয় (${shelters.length})`
                  : `Shelters (${shelters.length})`}
              </span>
            </button>

            <button
              onClick={locateMyGps}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-bold text-[#0284C7] hover:bg-sky-100 cursor-pointer"
            >
              <Navigation className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'আমার লোকেশন' : 'My GPS'}</span>
            </button>

            <a
              href={areaGoogleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0369A1] transition"
            >
              <ExternalLink className="h-4 w-4" />
              <span>{lang === 'bn' ? 'Google Maps অ্যাপে খুলুন' : 'Open Google Maps'}</span>
            </a>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setFilterCat('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
              filterCat === 'all'
                ? 'bg-[#0284C7] text-white border-[#0284C7]'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {lang === 'bn' ? `সব রিপোর্ট (${reports.length})` : `All (${reports.length})`}
          </button>
          {(Object.keys(CATEGORY_META) as HazardCategory[]).map((cat) => {
            const meta = CATEGORY_META[cat];
            const count = reports.filter((r) => r.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setFilterCat(cat)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
                  filterCat === cat
                    ? 'bg-slate-900 text-white border-slate-900'
                    : `${meta.bg} hover:opacity-90`
                }`}
              >
                {cat === 'waterlogging' && <Droplets className="h-3.5 w-3.5" />}
                {cat === 'open_manhole' && <AlertTriangle className="h-3.5 w-3.5" />}
                {cat === 'broken_road' && <Construction className="h-3.5 w-3.5" />}
                {cat === 'garbage_pile' && <Trash2 className="h-3.5 w-3.5" />}
                <span>{lang === 'bn' ? meta.labelBn : meta.labelEn}</span>
                <span className="opacity-80">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Safe Route Advisory */}
        {criticalManholes.length > 0 && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm text-red-900">
            <Navigation className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
            <div>
              <span className="font-extrabold">
                {lang === 'bn' ? 'সেফ রুট সতর্কতা: ' : 'Safe Route Advisory: '}
              </span>
              {lang === 'bn'
                ? `এই এলাকায় ${criticalManholes.length}টি খোলা ম্যানহোল/ড্রেন (${criticalManholes
                    .map((m) => m.landmark)
                    .join(', ')}) সক্রিয় আছে।`
                : `${criticalManholes.length} open manhole(s) active near ${criticalManholes
                    .map((m) => m.landmark)
                    .join(', ')}.`}
            </div>
          </div>
        )}

        {/* Map + Verification Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-2.5">
            <div
              ref={mapContainerRef}
              className="h-[460px] w-full rounded-xl border border-slate-200 overflow-hidden shadow-inner bg-slate-100"
            />

            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-slate-700 soft-panel">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-6 rounded-full bg-[#0891B2]" />
                {lang === 'bn' ? 'মূল ড্রেনেজ খাল' : 'Primary Drain Canal'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-6 border-b-2 border-dashed border-red-600" />
                {lang === 'bn' ? 'ব্লকড ড্রেন শাখা' : 'Blocked Tributary'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#14B8A6]" />
                {lang === 'bn' ? 'নিরাপদ আশ্রয়কেন্দ্র' : 'Safe Shelter'}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3 max-h-[505px] overflow-y-auto pr-1">
            {filteredReports.map((r) => {
              const meta = CATEGORY_META[r.category];
              const gmapsPin = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${r.landmark}, ${area.name_en}, Bangladesh`
              )}`;
              return (
                <div
                  key={r.id}
                  onClick={() => focusReportOnMap(r)}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 soft-panel hover:border-[#0284C7] transition cursor-pointer"
                >
                  <div className="flex gap-3">
                    {r.photo_url && (
                      <img
                        src={r.photo_url}
                        alt={r.title_en}
                        className="h-20 w-24 shrink-0 rounded-lg object-cover border border-slate-200"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.bg}`}
                        >
                          {lang === 'bn' ? meta.labelBn : meta.labelEn}
                        </span>
                        <span
                          className={`text-[11px] font-bold uppercase ${
                            r.status === 'resolved' ? 'text-emerald-600' : 'text-slate-500'
                          }`}
                        >
                          {r.status === 'resolved' ? '✅ Resolved' : '● Active'}
                        </span>
                      </div>
                      <h4 className="mt-1 text-sm font-bold text-slate-900 line-clamp-2">
                        {lang === 'bn' ? r.title_bn : r.title_en}
                      </h4>
                      <p className="text-xs text-slate-600 muted-text truncate mt-0.5">
                        📍 {r.landmark}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        disabled={votingId === r.id}
                        onClick={() => handleVote(r.id, 'still_there')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:border-amber-300 transition cursor-pointer"
                      >
                        <ThumbsUp className="h-3.5 w-3.5 text-amber-600" />
                        <span>
                          {lang === 'bn' ? 'এখনো আছে' : 'Still There'} ({r.still_there_count})
                        </span>
                      </button>
                      <button
                        disabled={votingId === r.id}
                        onClick={() => handleVote(r.id, 'resolved')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:border-emerald-300 transition cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        <span>
                          {lang === 'bn' ? 'সমাধান' : 'Resolved'} ({r.resolved_count})
                        </span>
                      </button>
                    </div>

                    <a
                      href={gmapsPin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Google Maps</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Nearest Shelters with Direct Google Maps Directions */}
      <div className="rounded-2xl border border-teal-200 bg-white p-6 shadow-sm surface-card">
        <h3 className="text-lg font-extrabold text-slate-900 mb-3">
          {lang === 'bn'
            ? 'নিকটবর্তী নিরাপদ আশ্রয়কেন্দ্র ও হাসপাতাল (Google Maps ডিরেকশন)'
            : 'Nearest Safe Shelters & Medical Centers (Google Maps Directions)'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {shelters.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/40 p-4"
            >
              <div>
                <div className="text-xs font-bold uppercase text-teal-800">{s.shelter_type}</div>
                <div className="text-base font-extrabold text-slate-900 mt-0.5">
                  {lang === 'bn' ? s.name_bn : s.name_en}
                </div>
                <div className="text-sm text-slate-600 mt-0.5">
                  Capacity: {s.capacity} • 📞 {s.phone}
                </div>
              </div>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}&travelmode=walking`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800 transition"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>{lang === 'bn' ? 'রাস্তা দেখুন (Google Maps)' : 'Get Directions'}</span>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
