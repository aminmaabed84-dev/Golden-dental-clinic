export type Lang = 'ar' | 'fr';
export type Theme = 'dark' | 'light';

export type ServiceCategory = 'all' | 'aesthetic' | 'ortho' | 'implant' | 'care' | 'emergency';

export interface LocalizedText {
  ar: string;
  fr: string;
}

export interface LocalizedList {
  ar: string[];
  fr: string[];
}

export interface ServiceItem {
  id: string;
  index: string;
  category: Exclude<ServiceCategory, 'all'>;
  featured?: boolean;
  title: LocalizedText;
  shortDesc: LocalizedText;
  fullDesc: LocalizedText;
  duration: LocalizedText;
  sessions: LocalizedText;
  comfortNote: LocalizedText;
  steps: LocalizedList;
  highlightTag?: LocalizedText;
}

export interface ShadeOption {
  code: string;
  label: LocalizedText;
  hex: string;
  shadowHex: string;
  highlightHex: string;
  summary: LocalizedText;
  recommendedPlan: LocalizedText;
  estimatedSessions: LocalizedText;
}

export interface OdfStage {
  index: string;
  monthRange: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  progressPercent: number;
  checklist: LocalizedList;
}

export interface TriageOption {
  id: string;
  title: LocalizedText;
  urgencyLabel: LocalizedText;
  urgencyLevel: 'immediate' | 'priority' | 'planned';
  recommendation: LocalizedText;
  actionType: 'call' | 'book';
  preselectServiceId: string;
  beforeVisit: LocalizedList;
}

export interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export interface AppointmentRecord {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  serviceId: string;
  serviceTitle: string;
  preferredDate: string;
  preferredSlot: 'morning' | 'afternoon' | 'evening' | 'emergency';
  notes: string;
}
