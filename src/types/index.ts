export type Role = "leader" | "engineering" | "sales" | "technician";
export type Severity = "low" | "medium" | "high" | "critical";
export type EquipmentFamily = "compressor" | "pump";
export type ServiceType = "inspection" | "preventive" | "repair" | "commissioning" | "sales_walkthrough";
export type PartAction = "replaced" | "ordered" | "adjusted" | "installed";

export interface Oem { id: string; name: string; families: EquipmentFamily[] }

export interface Customer {
  id: string; name: string; city: string; country: string;
  plantType: "food" | "pharma" | "automotive" | "chemicals" | "textiles";
  accountOwner: string;
}

export interface Asset {
  id: string; serial: string; family: EquipmentFamily; model: string;
  customerId: string; site: string; commissionedOn: string;
  runningHours: number;
}

export interface Technician { id: string; name: string; seniority: "junior" | "mid" | "senior"; skills: string[]; region: "india" | "europe" }

export interface ServiceReport {
  id: string; assetId: string; customerId: string; technicianId: string;
  type: ServiceType; date: string;
  summary: string;
  notes: string;
  // English text when the technician wrote in Danish or Italian.
  notesEn?: string;
  findingIds: string[];
  partsUsed: { partId: string; action: PartAction; qty: number }[];
  language: "en" | "da" | "it";
}

export interface Finding {
  id: string; reportId: string; assetId: string; customerId: string;
  component: string;
  sentence: string;
  originalSentence?: string;
  severity: Severity;
  clusterId: string | null;
  date: string;
}

export interface Cluster {
  id: string; name: string;
  family: EquipmentFamily; component: string;
  phrasings: { text: string; count: number }[];
  confidence: "high" | "medium" | "low";
  findingIds: string[];
  monthlyCounts: { month: string; count: number }[];
  likelyRootCause: string;
  recommendedCheck: string;
  partIds: string[];
  trendPct: number;
}

export interface Part { id: string; sku: string; name: string; unitPriceEur: number; family: EquipmentFamily }

export interface Job {
  id: string; assetId: string; technicianId: string; date: string;
  type: ServiceType; supervisorNote: string; status: "assigned" | "in_progress" | "done";
}

export interface ActionItem {
  id: string; kind: "sales_task" | "engineering_flag" | "template_check" | "notify_customer";
  clusterId: string; customerId?: string; owner: string; createdAt: string; status: "open" | "done";
  dueDate?: string; note?: string;
}
