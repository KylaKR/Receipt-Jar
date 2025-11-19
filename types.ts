export interface ReceiptData {
  id: string;
  merchantName: string;
  amount: number;
  currency: string;
  date: string; // ISO Date string YYYY-MM-DD
  category: string;
  imageUrl: string; // Base64 string
  createdAt: number;
}

export interface Jar {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  status: 'active' | 'archived';
  receipts: ReceiptData[];
}

export interface AIReceiptExtraction {
  merchantName: string;
  amount: number;
  currency: string;
  date: string;
  category: string;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  JAR_DETAIL = 'JAR_DETAIL',
  SETTINGS = 'SETTINGS',
}

export type PlanType = 'free' | 'pro';

export interface UserSettings {
  plan: PlanType;
  apiKey?: string; // User's custom API key
}

export const PLAN_LIMITS = {
  free: {
    maxJars: 3,
    maxReceiptsPerJar: 10,
  },
  pro: {
    maxJars: Infinity,
    maxReceiptsPerJar: Infinity,
  }
};