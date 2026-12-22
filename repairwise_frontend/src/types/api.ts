export type RawObject = Record<string, unknown>;

/* ---------------------------------- Assessment --------------------------------- */

export interface AssessmentProduct {
  name: string | null;
  brand: string | null;
  model: string | null;
  category: string | null;
  symptoms: string | null;
  imageUrl: string | null;
}

export type CvState = "detections" | "no_detections" | "not_configured" | "error" | "unavailable";

export interface DamageBox {
  values: [number, number, number, number];
  kind: "xyxy" | "xywh";
  normalized: boolean;
}

export interface DamageDetection {
  label: string;
  confidence: number | null;
  box: DamageBox | null;
}

export interface RepairRecommendation {
  issue: string;
  recommendedAction: string | null;
  difficulty: string | null;
  estimatedCost: string | null;
  /** A 0–100 number when the backend returns a numeric score, or a text label such as "low". */
  confidence: number | string | null;
}

export interface PartToSearch {
  query: string;
  reason: string | null;
}

export interface Assessment {
  id: string;
  status: string;
  statusLabel: string;
  isPartial: boolean;
  isPending: boolean;
  product: AssessmentProduct;
  score: number | null;
  scoreLabel: string | null;
  scoreLabelFromBackend: boolean;
  summary: string | null;
  complexity: string | null;
  detections: DamageDetection[];
  cvState: CvState;
  cvStatusRaw: string | null;
  cvMessage: string | null;
  repairs: RepairRecommendation[];
  partsToSearch: PartToSearch[];
  limitations: string[];
  disclaimer: string | null;
  createdAt: string | null;
  raw: RawObject;
}

export interface CreateAssessmentInput {
  image: File;
  productName: string;
  brand: string;
  model: string;
  category: string;
  symptoms: string;
}

export interface RepairabilityRequest {
  product_name: string;
  brand: string;
  model: string;
  category: string;
  symptoms: string;
  damage_analysis: {
    detections: Array<{
      label?: string;
      confidence?: number;
      bbox?: number[];
      [key: string]: unknown;
    }>;
  };
}

/* ---------------------------------- Shopping ---------------------------------- */

export interface PartListing {
  id: string;
  title: string;
  price: string | null;
  source: string | null;
  rating: number | null;
  reviewCount: number | null;
  thumbnail: string | null;
  link: string | null;
}

export interface PartsSearchResult {
  query: string;
  listings: PartListing[];
  searchUrl: string | null;
  provider: string | null;
  message: string | null;
}

/* -------------------------------- Repair shops -------------------------------- */

export interface RepairShop {
  id: string;
  name: string;
  address: string | null;
  rating: number | null;
  reviewCount: number | null;
  phone: string | null;
  website: string | null;
  mapsUrl: string | null;
  latitude: number | null;
  longitude: number | null;
}

export interface RepairShopsResult {
  shops: RepairShop[];
  provider: string | null;
  message: string | null;
  configured: boolean;
}

export interface GeoPoint {
  latitude: number;
  longitude: number;
  label: string;
}

/* ----------------------------------- History ---------------------------------- */

export interface HistoryEntry {
  assessmentId: string;
  productName: string;
  brand: string | null;
  model: string | null;
  category: string | null;
  symptoms: string | null;
  status: string;
  score: number | null;
  scoreLabel: string | null;
  assessedAt: string;
  savedAt: string;
  imageThumbnail: string | null;
}
