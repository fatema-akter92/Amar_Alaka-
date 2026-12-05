import time
from datetime import datetime, timezone
import requests

# In-memory cache for Open-Meteo responses (5 minutes TTL)
_WEATHER_CACHE = {}
CACHE_TTL_SECONDS = 300


def fetch_live_weather(lat: float, lon: float) -> dict:
    """Fetch live weather and 24h precipitation forecast from Open-Meteo with graceful fallback."""
    cache_key = f'{round(lat, 3)}_{round(lon, 3)}'
    now = time.time()
    cached = _WEATHER_CACHE.get(cache_key)
    if cached and (now - cached['fetched_at'] < CACHE_TTL_SECONDS):
        return cached['data']

    url = (
        'https://api.open-meteo.com/v1/forecast'
        f'?latitude={lat}&longitude={lon}'
        '&current=temperature_2m,relative_humidity_2m,precipitation,rain,wind_speed_10m'
        '&hourly=precipitation_probability,precipitation'
        '&forecast_days=1&timezone=Asia%2FDhaka'
    )
    try:
        resp = requests.get(url, timeout=6)
        resp.raise_for_status()
        raw = resp.json()
        current = raw.get('current', {})
        hourly = raw.get('hourly', {})
        probs = hourly.get('precipitation_probability', [])[:12]
        precips = hourly.get('precipitation', [])[:12]
        data = {
            'is_live': True,
            'source': 'Open-Meteo Live API',
            'fetched_at_iso': datetime.now(timezone.utc).isoformat(),
            'temperature_c': current.get('temperature_2m', 28.0),
            'humidity_pct': current.get('relative_humidity_2m', 76),
            'current_rain_mm': current.get('rain', current.get('precipitation', 0.0)),
            'wind_speed_kmh': current.get('wind_speed_10m', 9.0),
            'next_12h_rain_mm': round(sum(precips), 1) if precips else 0.0,
            'max_rain_prob_pct': max(probs) if probs else 20,
        }
        _WEATHER_CACHE[cache_key] = {'fetched_at': now, 'data': data}
        return data
    except Exception:
        return {
            'is_live': False,
            'source': 'Cached Baseline (Open-Meteo unreachable)',
            'fetched_at_iso': datetime.now(timezone.utc).isoformat(),
            'temperature_c': 29.0,
            'humidity_pct': 78,
            'current_rain_mm': 4.2,
            'wind_speed_kmh': 11.0,
            'next_12h_rain_mm': 18.5,
            'max_rain_prob_pct': 65,
        }


def compute_area_risk(area, weather: dict, reports) -> dict:
    """Compute transparent, rule-based composite climate & urban hazard risk score (0-100)."""
    active_reports = [r for r in reports if r.status == 'active']
    counts = {
        'waterlogging': sum(1 for r in active_reports if r.category == 'waterlogging'),
        'open_manhole': sum(1 for r in active_reports if r.category == 'open_manhole'),
        'broken_road': sum(1 for r in active_reports if r.category == 'broken_road'),
        'garbage_pile': sum(1 for r in active_reports if r.category == 'garbage_pile'),
    }

    rain_factor = min(35.0, weather['current_rain_mm'] * 2.2 + weather['next_12h_rain_mm'] * 0.65)
    drainage_deficit = max(0.0, (100 - area.drainage_score) * 0.30)
    elevation_penalty = max(0.0, (9.0 - area.elevation_m) * 3.0)
    hazard_pressure = min(
        35.0,
        counts['waterlogging'] * 8.0
        + counts['open_manhole'] * 10.0
        + counts['garbage_pile'] * 5.5
        + counts['broken_road'] * 4.0,
    )

    score = round(min(98, max(12, rain_factor + drainage_deficit + elevation_penalty + hazard_pressure)))
    if score >= 70:
        level = 'high'
    elif score >= 42:
        level = 'medium'
    else:
        level = 'low'

    reasons_en = []
    reasons_bn = []
    if weather['next_12h_rain_mm'] >= 10 or weather['current_rain_mm'] >= 2:
        reasons_en.append(f"Forecast/live rainfall ({weather['next_12h_rain_mm']} mm / 12h)")
        reasons_bn.append(f"বৃষ্টিপাতের চাপ (আগামী ১২ ঘণ্টায় {weather['next_12h_rain_mm']} মি.মি.)")
    if counts['open_manhole'] > 0:
        reasons_en.append(f"{counts['open_manhole']} critical open manhole(s) reported")
        reasons_bn.append(f"{counts['open_manhole']}টি খোলা ম্যানহোল (জীবনঝুঁকি)")
    if counts['waterlogging'] > 0:
        reasons_en.append(f"{counts['waterlogging']} active waterlogging spot(s)")
        reasons_bn.append(f"{counts['waterlogging']}টি সক্রিয় জলাবদ্ধতা স্পট")
    if counts['garbage_pile'] > 0:
        reasons_en.append(f"{counts['garbage_pile']} garbage pile(s) blocking drains")
        reasons_bn.append(f"{counts['garbage_pile']}টি ময়লার স্তূপ ড্রেনের মুখ আটকে আছে")
    if area.drainage_score < 55:
        reasons_en.append(f"Low baseline drainage capacity ({area.drainage_score}/100)")
        reasons_bn.append(f"এলাকার দুর্বল ড্রেনেজ সক্ষমতা ({area.drainage_score}/100)")
    if not reasons_en:
        reasons_en.append('Moderate weather with low active hazard density')
        reasons_bn.append('স্বাভাবিক আবহাওয়া এবং কম সংখ্যক সক্রিয় ঝুঁকি')

    total_verifications = sum(r.still_there_count for r in active_reports)
    confidence_pct = 86 if weather['is_live'] and len(active_reports) >= 2 else (72 if weather['is_live'] else 54)

    return {
        'score': score,
        'level': level,
        'counts': counts,
        'total_active_reports': len(active_reports),
        'reasons_en': reasons_en,
        'reasons_bn': reasons_bn,
        'evidence': {
            'weather_is_live': weather['is_live'],
            'weather_source': weather['source'],
            'weather_timestamp': weather['fetched_at_iso'],
            'community_reports_used': len(active_reports),
            'community_verifications': total_verifications,
            'confidence_pct': confidence_pct,
            'method_label': 'Rule-Based Composite Index (Live Weather + Ground-Truth Reports)',
            'uncertainty_warning_en': (
                None if weather['is_live']
                else 'Live Open-Meteo feed unreachable; using cached baseline rainfall estimate.'
            ),
            'uncertainty_warning_bn': (
                None if weather['is_live']
                else 'লাইভ আবহাওয়া ফিড পাওয়া যায়নি; সর্বশেষ সংরক্ষিত অনুমান দেখানো হচ্ছে।'
            ),
        },
    }


def run_what_if_simulation(
    area,
    weather: dict,
    reports,
    rainfall_delta_pct: int,
    drainage_improvement_pct: int,
    response_level: str,
) -> dict:
    """Illustrative What-if Climate Simulator comparing baseline vs alternative scenario."""
    baseline = compute_area_risk(area, weather, reports)
    base_score = baseline['score']

    # If current day is dry (0 mm), use 35 mm monsoon reference when testing positive rainfall shock
    effective_base_rain = (
        weather['next_12h_rain_mm']
        if weather['next_12h_rain_mm'] > 2.0
        else (35.0 if rainfall_delta_pct > 0 else 5.0)
    )
    sim_rain_12h = round(max(0.0, effective_base_rain * (1 + rainfall_delta_pct / 100.0)), 1)
    sim_current_rain = max(0.0, weather['current_rain_mm'] * (1 + rainfall_delta_pct / 100.0))
    sim_drainage = round(
        min(100, area.drainage_score + (100 - area.drainage_score) * (drainage_improvement_pct / 100.0)),
        1,
    )

    response_bonus = {'low': 0, 'medium': 7, 'high': 15}.get(response_level, 5)
    garbage_reduction = baseline['counts']['garbage_pile'] * (drainage_improvement_pct / 100.0) * 5.5

    rain_factor = min(40.0, sim_current_rain * 2.2 + sim_rain_12h * 0.65)
    drainage_deficit = max(0.0, (100 - sim_drainage) * 0.30)
    elevation_penalty = max(0.0, (9.0 - area.elevation_m) * 3.0)
    hazard_pressure = max(
        0.0,
        min(
            35.0,
            baseline['counts']['waterlogging'] * 8.0
            + baseline['counts']['open_manhole'] * 10.0
            + baseline['counts']['garbage_pile'] * 5.5
            + baseline['counts']['broken_road'] * 4.0
            - garbage_reduction,
        ),
    )

    sim_score = round(min(99, max(8, rain_factor + drainage_deficit + elevation_penalty + hazard_pressure - response_bonus)))
    sim_level = 'high' if sim_score >= 70 else ('medium' if sim_score >= 42 else 'low')

    return {
        'is_illustrative': True,
        'disclaimer_en': 'Illustrative scenario simulation based on rule-based weights — not an official hydrological flood forecast.',
        'disclaimer_bn': 'এটি একটি কাল্পনিক Rule-based সিমুলেশন — এটি কোনো সরকারি বা চূড়ান্ত বন্যার পূর্বাভাস নয়।',
        'baseline': {'score': base_score, 'level': baseline['level']},
        'simulated': {
            'score': sim_score,
            'level': sim_level,
            'delta': sim_score - base_score,
            'rain_12h_mm': sim_rain_12h,
            'drainage_score': sim_drainage,
        },
        'inputs': {
            'rainfall_delta_pct': rainfall_delta_pct,
            'drainage_improvement_pct': drainage_improvement_pct,
            'response_level': response_level,
        },
    }


def generate_action_plan(area, risk_data: dict, reports, budget_lakh: float, volunteers: int) -> dict:
    """Dual-mode Action Planner: Civic Budget Priorities + Community Micro-Actions."""
    counts = risk_data['counts']
    civic_candidates = []

    if counts['open_manhole'] > 0:
        civic_candidates.append({
            'id': 'act-manhole',
            'priority': 1,
            'tag': 'LIFE SAFETY',
            'title_en': f"Install temporary barricades & covers on {counts['open_manhole']} open manhole(s)",
            'title_bn': f"{counts['open_manhole']}টি খোলা ম্যানহোলে জরুরি ব্যারিকেড ও ঢাকনা বসানো",
            'cost_lakh': 0.5 * counts['open_manhole'],
            'risk_reduction_pts': 18,
            'reason_en': 'Open manholes under rainwater cause fatal accidents.',
            'reason_bn': 'জমা পানির নিচে খোলা ম্যানহোল প্রাণঘাতী দুর্ঘটনার কারণ।',
        })

    if counts['garbage_pile'] > 0 or area.drainage_score < 60:
        civic_candidates.append({
            'id': 'act-drain',
            'priority': 2,
            'tag': 'HIGH IMPACT',
            'title_en': 'Deploy mobile drain-desilting crew & clear clogged catch-pits',
            'title_bn': 'আটকে থাকা ড্রেনের মুখ ও ক্যাচ-পিট পরিষ্কারে জরুরি টিম পাঠানো',
            'cost_lakh': 1.5,
            'risk_reduction_pts': 15,
            'reason_en': 'Restores stormwater flow before peak rain.',
            'reason_bn': 'ভারী বৃষ্টির আগে পানি নিষ্কাশন সচল রাখে।',
        })

    if counts['waterlogging'] > 0:
        civic_candidates.append({
            'id': 'act-pump',
            'priority': 3,
            'tag': 'EMERGENCY PUMP',
            'title_en': f"Deploy portable suction pump at {counts['waterlogging']} waterlogged point(s)",
            'title_bn': f"{counts['waterlogging']}টি জলাবদ্ধ স্থানে পোর্টেবল পাম্প স্থাপন",
            'cost_lakh': 2.5,
            'risk_reduction_pts': 14,
            'reason_en': 'Clears knee-deep water on main commuter roads.',
            'reason_bn': 'প্রধান সড়কের হাঁটু পানি দ্রুত সরাতে কার্যকর।',
        })

    if counts['broken_road'] > 0:
        civic_candidates.append({
            'id': 'act-road',
            'priority': 4,
            'tag': 'INFRASTRUCTURE',
            'title_en': f"Emergency cold-patch repair on {counts['broken_road']} damaged road segment(s)",
            'title_bn': f"{counts['broken_road']}টি ভাঙা রাস্তায় জরুরি প্যাচ মেরামত",
            'cost_lakh': 3.5,
            'risk_reduction_pts': 9,
            'reason_en': 'Keeps ambulance & emergency transit routes passable.',
            'reason_bn': 'অ্যাম্বুলেন্স ও জরুরি যানবাহন চলাচল সচল রাখে।',
        })

    civic_candidates.append({
        'id': 'act-sensor',
        'priority': 5,
        'tag': 'MONITORING',
        'title_en': 'Place low-cost water-level gauge & QR reporting board',
        'title_bn': 'গুরুত্বপূর্ণ মোড়ে পানির স্তর মাপার স্কেল ও QR রিপোর্ট বোর্ড বসানো',
        'cost_lakh': 0.8,
        'risk_reduction_pts': 6,
        'reason_en': 'Improves real-time data freshness for future alerts.',
        'reason_bn': 'ভবিষ্যতে নির্ভুল ডেটা ও দ্রুত সতর্কতা নিশ্চিত করে।',
    })

    remaining = budget_lakh
    selected_civic = []
    for item in civic_candidates:
        affordable = item['cost_lakh'] <= remaining
        if affordable:
            remaining = round(remaining - item['cost_lakh'], 2)
        selected_civic.append({**item, 'within_budget': affordable})

    community_actions = [
        {
            'id': 'comm-1',
            'title_en': f"Clear plastic waste from local drain grates in {area.name_en}",
            'title_bn': f"{area.name_bn}-এর ড্রেনের মুখের পলিথিন ও ময়লা পরিষ্কার অভিযান",
            'volunteers_needed': 6,
            'can_execute_now': volunteers >= 6,
            'impact_en': 'Prevents localized street flooding during sudden showers.',
            'impact_bn': 'হঠাৎ বৃষ্টিতে রাস্তায় পানি জমে যাওয়া প্রতিরোধ করে।',
        },
        {
            'id': 'comm-2',
            'title_en': 'Place red warning flags/bamboo markers near reported open manholes',
            'title_bn': 'রিপোর্টকৃত খোলা ম্যানহোলের পাশে লাল পতাকা বা বাঁশের সতর্কতা চিহ্ন দেওয়া',
            'volunteers_needed': 3,
            'can_execute_now': volunteers >= 3,
            'impact_en': 'Immediate zero-cost protection for pedestrians & rickshaws.',
            'impact_bn': 'পথচারী ও রিকশাচালকদের তাৎক্ষণিক প্রাণরক্ষা করে।',
        },
        {
            'id': 'comm-3',
            'title_en': 'Verify active hazard pins ("Still There" / "Resolved") on Amar Alaka',
            'title_bn': 'এলাকার সক্রিয় রিপোর্টগুলো সরেজমিনে যাচাই (Verify) করা',
            'volunteers_needed': 2,
            'can_execute_now': volunteers >= 2,
            'impact_en': 'Keeps emergency map accurate for neighbors.',
            'impact_bn': 'প্রতিবেশীদের জন্য ম্যাপের তথ্য নির্ভুল রাখে।',
        },
    ]

    return {
        'budget_lakh': budget_lakh,
        'remaining_budget_lakh': remaining,
        'volunteers_available': volunteers,
        'civic_actions': selected_civic,
        'community_actions': community_actions,
    }


def answer_bangla_assistant(area, weather: dict, risk_data: dict, reports, shelters, question: str, lang: str = 'bn') -> dict:
    """Grounded bilingual assistant that answers strictly from live weather + DB hazards."""
    q = question.lower()
    counts = risk_data['counts']
    active = [r for r in reports if r.status == 'active']
    manholes = [r for r in active if r.category == 'open_manhole']
    waterlogs = [r for r in active if r.category == 'waterlogging']

    if any(k in q for k in ['manhole', 'ম্যানহোল', 'গর্ত']):
        if manholes:
            places_bn = ', '.join(m.landmark for m in manholes[:3])
            places_en = places_bn
            ans_bn = f"⚠️ সতর্কতা: {area.name_bn} এলাকায় এখন {len(manholes)}টি খোলা ম্যানহোল রিপোর্ট করা আছে ({places_bn})। বৃষ্টির পানিতে হাঁটার সময় এই স্থানগুলো এড়িয়ে চলুন।"
            ans_en = f"⚠️ Warning: {len(manholes)} open manhole(s) reported in {area.name_en} ({places_en}). Avoid walking through waterlogged spots near these landmarks."
        else:
            ans_bn = f"✅ {area.name_bn} এলাকায় এখন পর্যন্ত কোনো সক্রিয় খোলা ম্যানহোল রিপোর্ট পাওয়া যায়নি। তবুও জলাবদ্ধ রাস্তায় সাবধানে চলুন।"
            ans_en = f"✅ No active open manholes are currently reported in {area.name_en}. Still exercise caution on flooded streets."
    elif any(k in q for k in ['shelter', 'আশ্রয়', 'হাসপাতাল', 'নিরাপদ', 'safe', 'hospital']):
        if shelters:
            s_bn = '; '.join(f"{s.name_bn} (ফোন: {s.phone})" for s in shelters[:3])
            s_en = '; '.join(f"{s.name_en} (Phone: {s.phone})" for s in shelters[:3])
            ans_bn = f"🏥 {area.name_bn}-এর নিকটবর্তী নিরাপদ আশ্রয়কেন্দ্র ও হাসপাতাল: {s_bn}। জরুরি প্রয়োজনে ৯৯৯-এ কল করুন।"
            ans_en = f"🏥 Nearest safe shelters & clinics in {area.name_en}: {s_en}. Call 999 in emergencies."
        else:
            ans_bn = f"{area.name_bn}-এর জন্য ডাটাবেসে আশ্রয়কেন্দ্রের তথ্য সীমিত। জরুরি প্রয়োজনে ৯৯৯-এ যোগাযোগ করুন।"
            ans_en = f"Shelter data for {area.name_en} is limited. Call 999 for emergency support."
    elif any(k in q for k in ['কেন', 'ঝুঁকি', 'why', 'risk', 'rain', 'বৃষ্টি']):
        reasons_bn = ' • '.join(risk_data['reasons_bn'])
        reasons_en = ' • '.join(risk_data['reasons_en'])
        ans_bn = f"📊 {area.name_bn}-এর বর্তমান Risk Score {risk_data['score']}/100 ({risk_data['level'].upper()})। মূল কারণ: {reasons_bn}। (উৎস: {weather['source']} ও {risk_data['total_active_reports']}টি কমিউনিটি রিপোর্ট)"
        ans_en = f"📊 {area.name_en} Risk Score is {risk_data['score']}/100 ({risk_data['level'].upper()}). Key factors: {reasons_en}. (Source: {weather['source']} & {risk_data['total_active_reports']} community reports)"
    else:
        ans_bn = (
            f"📍 {area.name_bn} সারসংক্ষেপ: তাপমাত্রা {weather['temperature_c']}°C, আগামী ১২ ঘণ্টায় সম্ভাব্য বৃষ্টি {weather['next_12h_rain_mm']} মি.মি.। "
            f"সক্রিয় রিপোর্ট: জলাবদ্ধতা {counts['waterlogging']}টি, খোলা ম্যানহোল {counts['open_manhole']}টি, ভাঙা রাস্তা {counts['broken_road']}টি, ময়লার স্তূপ {counts['garbage_pile']}টি। "
            f"করণীয় জানতে 'ঝুঁকি কেন বেশি?', 'খোলা ম্যানহোল কোথায়?' অথবা 'কাছের আশ্রয়কেন্দ্র' লিখে প্রশ্ন করুন।"
        )
        ans_en = (
            f"📍 {area.name_en} Summary: Temp {weather['temperature_c']}°C, 12h rain {weather['next_12h_rain_mm']} mm. "
            f"Active hazards: {counts['waterlogging']} waterlogging, {counts['open_manhole']} open manholes, {counts['broken_road']} broken roads, {counts['garbage_pile']} garbage piles. "
            f"Ask 'Why is risk high?', 'Any open manholes?', or 'Nearest shelters?'."
        )

    return {
        'answer': ans_bn if lang == 'bn' else ans_en,
        'answer_bn': ans_bn,
        'answer_en': ans_en,
        'sources': [weather['source'], f"{risk_data['total_active_reports']} verified community reports"],
        'is_live_weather': weather['is_live'],
    }
