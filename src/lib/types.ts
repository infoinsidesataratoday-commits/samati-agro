export type LanguageCode = 'en' | 'hi' | 'mr' | 'es';
export type UserRoleType = 'super_admin' | 'editor' | 'reviewer';
export type ModelSpecimenType = 'orchard_crate' | 'grain_silo' | 'botanical_pack' | 'citrus_harvest';

export const VALIDATION_LIMITS = {
  idMax: 128,
  slugMax: 80,
  titleMax: 160,
  shortDescMax: 400,
  fullDescMax: 4000,
  bodyMax: 8000,
  emailMax: 160,
  phoneMax: 40,
  messageMax: 2000,
  coverNoteMax: 2500,
  urlMax: 500,
} as const;

export const SLUG_PATTERN = /^[a-z0-9-]+$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface PageContent {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  heroDescription: string;
  bodyText: string;
  highlights: string[];
  updatedAt?: unknown;
  updatedBy: string;
}

export interface ProductCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  imageUrl: string;
  updatedAt?: unknown;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  categoryName: string;
  shortDescription: string;
  fullDescription: string;
  originNote: string;
  packagingOptions: string[];
  shelfLife: string;
  hsCodeNote: string;
  modelType: ModelSpecimenType;
  accentColor: string;
  imageUrl: string;
  featured: boolean;
  status: 'published' | 'draft';
  updatedAt?: unknown;
}

export interface MediaAsset {
  id: string;
  title: string;
  mediaType: 'image' | 'video';
  url: string;
  altText: string;
  category: string;
  createdAt?: unknown;
  createdBy: string;
}

export interface NewsItem {
  id: string;
  slug: string;
  title: string;
  kind: 'news' | 'press' | 'event';
  excerpt: string;
  content: string;
  publishedDate: string;
  imageUrl: string;
  status: 'published' | 'draft';
  updatedAt?: unknown;
}

export interface JobListing {
  id: string;
  title: string;
  department: string;
  locationNote: string;
  employmentType: 'Full-Time' | 'Internship' | 'Contract';
  summary: string;
  requirements: string[];
  status: 'published' | 'closed';
  updatedAt?: unknown;
}

export interface Enquiry {
  id: string;
  enquiryType: 'general' | 'export' | 'supplier' | 'farmer' | 'newsletter';
  fullName: string;
  organization: string;
  email: string;
  phone: string;
  country: string;
  productInterest: string;
  message: string;
  status: 'new' | 'reviewed' | 'archived';
  createdAt?: unknown;
}

export interface PartnerRecord {
  id: string;
  organizationName: string;
  partnerType: 'buyer' | 'importer' | 'supplier' | 'farmer_group';
  regionNote: string;
  contactName: string;
  contactEmail: string;
  status: 'active' | 'prospect' | 'inactive';
  notes: string;
  updatedAt?: unknown;
}

export interface CareerApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  applicantName: string;
  email: string;
  phone: string;
  experienceSummary: string;
  coverNote: string;
  status: 'received' | 'shortlisted' | 'archived';
  createdAt?: unknown;
}

export interface SeoConfig {
  id: string;
  route: string;
  title: string;
  description: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  updatedAt?: unknown;
}

export interface WebsiteSettings {
  id: string;
  siteName: string;
  tagline: string;
  whatsappNumber: string;
  contactEmail: string;
  exportEmail: string;
  headquartersNote: string;
  defaultLanguage: LanguageCode;
  enable3DHero: boolean;
  updatedAt?: unknown;
}

export interface UserRoleRecord {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: UserRoleType;
  active: boolean;
  updatedAt?: unknown;
}
