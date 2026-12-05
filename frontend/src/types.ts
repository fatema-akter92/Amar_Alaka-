export type Lang = 'bn' | 'en';
export type UserRole = 'resident' | 'authority';

export type HazardCategory =
  | 'waterlogging'
  | 'open_manhole'
  | 'broken_road'
  | 'garbage_pile';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  assigned_zone: string;
}

export interface Area {
  id: number;
  slug: string;
  name_en: string;
  name_bn: string;
  parent_zone: string;
  zone_type: 'major' | 'local';
  lat: number;
  lon: number;
  drainage_score: number;
  elevation_m: number;
  population_density: string;
  image_url: string;
  active_report_count: number;
}

export interface WeatherData {
  is_live: boolean;
  source: string;
  fetched_at_iso: string;
  temperature_c: number;
  humidity_pct: number;
  current_rain_mm: number;
  wind_speed_kmh: number;
  next_12h_rain_mm: number;
  max_rain_prob_pct: number;
}

export interface RiskEvidence {
  weather_is_live: boolean;
  weather_source: string;
  weather_timestamp: string;
  community_reports_used: number;
  community_verifications: number;
  confidence_pct: number;
  method_label: string;
  uncertainty_warning_en: string | null;
  uncertainty_warning_bn: string | null;
}

export interface RiskData {
  score: number;
  level: 'low' | 'medium' | 'high';
  counts: Record<HazardCategory, number>;
  total_active_reports: number;
  reasons_en: string[];
  reasons_bn: string[];
  evidence: RiskEvidence;
}

export interface HazardReport {
  id: number;
  area_slug: string;
  area_name_en: string;
  area_name_bn: string;
  reporter_name: string;
  category: HazardCategory;
  severity: 'low' | 'medium' | 'critical';
  water_depth: 'none' | 'ankle' | 'knee' | 'waist';
  title_en: string;
  title_bn: string;
  description_en: string;
  description_bn: string;
  landmark: string;
  lat: number;
  lon: number;
  photo_url: string;
  still_there_count: number;
  resolved_count: number;
  status: 'active' | 'resolved';
  authority_status: 'pending' | 'dispatched' | 'resolved';
  authority_note: string;
  created_at: string;
}

export interface Shelter {
  id: number;
  name_en: string;
  name_bn: string;
  shelter_type: 'school' | 'hospital' | 'community_center';
  lat: number;
  lon: number;
  capacity: number;
  phone: string;
}

export interface CleanupAction {
  id: number;
  title_en: string;
  title_bn: string;
  location_detail: string;
  needed_volunteers: number;
  joined_volunteers: number;
  scheduled_time: string;
  is_completed: boolean;
}

export interface LocalityMission {
  id: number;
  area_slug: string;
  agency: 'city_corp' | 'unicef' | 'wasa' | 'red_crescent';
  mission_type: 'safe_water' | 'dengue_fogging' | 'school_wash' | 'drain_desilting' | 'medical_kit';
  title_en: string;
  title_bn: string;
  target_beneficiaries: number;
  progress_pct: number;
  status: 'planned' | 'active' | 'completed';
  lead_officer: string;
  created_at: string;
}

export interface ReliefItem {
  id: number;
  area_slug: string;
  category: 'water' | 'medicine' | 'food' | 'rescue';
  title_en: string;
  title_bn: string;
  needed_qty: number;
  pledged_qty: number;
  unit: string;
  contact_phone: string;
  created_at: string;
}

export interface DashboardData {
  area: Area;
  weather: WeatherData;
  risk: RiskData;
  reports: HazardReport[];
  shelters: Shelter[];
  cleanups: CleanupAction[];
  missions: LocalityMission[];
  relief_items: ReliefItem[];
  cached_at?: string;
  from_offline_cache?: boolean;
}

export interface SimulationResult {
  is_illustrative: boolean;
  disclaimer_en: string;
  disclaimer_bn: string;
  baseline: { score: number; level: string };
  simulated: {
    score: number;
    level: string;
    delta: number;
    rain_12h_mm?: number;
    drainage_score?: number;
  };
}

export interface ActionPlanResult {
  budget_lakh: number;
  remaining_budget_lakh: number;
  volunteers_available: number;
  civic_actions: Array<{
    id: string;
    priority: number;
    tag: string;
    title_en: string;
    title_bn: string;
    cost_lakh: number;
    risk_reduction_pts: number;
    reason_en: string;
    reason_bn: string;
    within_budget: boolean;
  }>;
  community_actions: Array<{
    id: string;
    title_en: string;
    title_bn: string;
    volunteers_needed: number;
    can_execute_now: boolean;
    impact_en: string;
    impact_bn: string;
  }>;
}
