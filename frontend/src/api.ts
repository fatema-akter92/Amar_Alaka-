import type {
  ActionPlanResult,
  Area,
  AuthUser,
  CleanupAction,
  DashboardData,
  HazardReport,
  Lang,
  LocalityMission,
  ReliefItem,
  SimulationResult,
  UserRole,
} from './types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const TOKEN_KEY = 'amar_alaka_token';
const USER_KEY = 'amar_alaka_user';
const AREAS_CACHE_KEY = 'amar_alaka_areas_cache';

export function getStoredAuth(): { token: string | null; user: AuthUser | null } {
  const token = localStorage.getItem(TOKEN_KEY);
  const rawUser = localStorage.getItem(USER_KEY);
  try {
    return { token, user: rawUser ? JSON.parse(rawUser) : null };
  } catch {
    return { token: null, user: null };
  }
}

export function saveAuth(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const { token } = getStoredAuth();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Token ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || 'Request failed');
  }
  return data as T;
}

export async function fetchAreas(): Promise<Area[]> {
  try {
    const areas = await request<Area[]>('/areas/');
    localStorage.setItem(AREAS_CACHE_KEY, JSON.stringify(areas));
    return areas;
  } catch (err) {
    const cached = localStorage.getItem(AREAS_CACHE_KEY);
    if (cached) return JSON.parse(cached) as Area[];
    throw err;
  }
}

export async function fetchDashboard(slug: string, forceOffline = false): Promise<DashboardData> {
  const cacheKey = `amar_alaka_dash_${slug}`;
  if (forceOffline) {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached) as DashboardData;
      return { ...parsed, from_offline_cache: true };
    }
  }
  try {
    const data = await request<DashboardData>(`/areas/${slug}/dashboard/`);
    const withTime = { ...data, cached_at: new Date().toISOString(), from_offline_cache: false };
    localStorage.setItem(cacheKey, JSON.stringify(withTime));
    return withTime;
  } catch (err) {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached) as DashboardData;
      return { ...parsed, from_offline_cache: true };
    }
    throw err;
  }
}

export async function loginApi(email: string, password: string) {
  return request<{ token: string; user: AuthUser }>('/auth/login/', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function registerApi(
  name: string,
  email: string,
  password: string,
  role: UserRole,
  assignedZone: string
) {
  return request<{ token: string; user: AuthUser }>('/auth/register/', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, role, assigned_zone: assignedZone }),
  });
}

export async function createReportApi(payload: {
  area_slug: string;
  category: string;
  severity: string;
  water_depth: string;
  title_en: string;
  title_bn: string;
  description_en: string;
  description_bn: string;
  landmark: string;
  lat: number;
  lon: number;
  photo_url: string;
}) {
  return request<HazardReport>('/reports/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function voteReportApi(reportId: number, vote: 'still_there' | 'resolved') {
  return request<HazardReport>(`/reports/${reportId}/vote/`, {
    method: 'POST',
    body: JSON.stringify({ vote }),
  });
}

export async function dispatchReportApi(
  reportId: number,
  authorityStatus: 'pending' | 'dispatched' | 'resolved',
  authorityNote: string
) {
  return request<HazardReport>(`/reports/${reportId}/dispatch/`, {
    method: 'POST',
    body: JSON.stringify({
      authority_status: authorityStatus,
      authority_note: authorityNote,
    }),
  });
}

export async function joinCleanupApi(cleanupId: number) {
  return request<CleanupAction>(`/cleanups/${cleanupId}/join/`, {
    method: 'POST',
  });
}

export async function createMissionApi(payload: {
  area_slug: string;
  agency: string;
  mission_type: string;
  title_en: string;
  title_bn: string;
  target_beneficiaries: number;
}) {
  return request<LocalityMission>('/missions/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function advanceMissionApi(missionId: number) {
  return request<LocalityMission>(`/missions/${missionId}/advance/`, {
    method: 'POST',
  });
}

export async function createReliefApi(payload: {
  area_slug: string;
  category: string;
  title_en: string;
  title_bn: string;
  needed_qty: number;
  unit: string;
  contact_phone: string;
}) {
  return request<ReliefItem>('/relief/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function pledgeReliefApi(itemId: number, amount = 10) {
  return request<ReliefItem>(`/relief/${itemId}/pledge/`, {
    method: 'POST',
    body: JSON.stringify({ amount }),
  });
}

export async function simulateApi(
  areaSlug: string,
  rainfallDeltaPct: number,
  drainageImprovementPct: number,
  responseLevel: string
) {
  return request<SimulationResult>('/simulate/', {
    method: 'POST',
    body: JSON.stringify({
      area_slug: areaSlug,
      rainfall_delta_pct: rainfallDeltaPct,
      drainage_improvement_pct: drainageImprovementPct,
      response_level: responseLevel,
    }),
  });
}

export async function actionPlannerApi(areaSlug: string, budgetLakh: number, volunteers: number) {
  return request<ActionPlanResult>('/action-planner/', {
    method: 'POST',
    body: JSON.stringify({
      area_slug: areaSlug,
      budget_lakh: budgetLakh,
      volunteers,
    }),
  });
}

export async function assistantApi(areaSlug: string, question: string, lang: Lang) {
  return request<{
    answer: string;
    answer_bn: string;
    answer_en: string;
    sources: string[];
    is_live_weather: boolean;
  }>('/assistant/', {
    method: 'POST',
    body: JSON.stringify({ area_slug: areaSlug, question, lang }),
  });
}
