export type Language = 'en' | 'hi';

export type EnquiryStatus =
  | 'New'
  | 'Pending'
  | 'Contacted'
  | 'Quotation Sent'
  | 'Confirmed'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export type QuotationStatus = 'Draft' | 'Sent' | 'Accepted' | 'Expired' | 'Cancelled';

export interface AdminProfile {
  id: string;
  uid: string;
  email: string;
  name: string;
  role: 'super_admin';
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  city: string;
  address?: string;
  notes?: string;
  totalEnquiries: number;
  createdAt: string;
  updatedAt: string;
}

export interface Enquiry {
  id: string;
  enquiryCode: string;
  name: string;
  mobile: string;
  email?: string;
  city: string;
  address?: string;
  category: string;
  measurements?: string;
  materialPreference?: string;
  budget?: string;
  referenceImageUrl?: string;
  requirements?: string;
  status: EnquiryStatus;
  sourcePage?: string;
  internalNotes?: string;
  customerId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  shortDescEn: string;
  shortDescHi: string;
  descriptionEn: string;
  descriptionHi: string;
  imageUrl: string;
  featuresEn: string[];
  featuresHi: string[];
  designOptionsEn: string[];
  designOptionsHi: string[];
  materialsEn: string[];
  materialsHi: string[];
  startingRateTextEn?: string;
  startingRateTextHi?: string;
  seoTitle?: string;
  seoDescription?: string;
  sortOrder: number;
  featured: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  titleEn: string;
  titleHi: string;
  category: string;
  imageUrl: string;
  altTextEn: string;
  altTextHi?: string;
  captionEn?: string;
  captionHi?: string;
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  category: string;
  location: string;
  summaryEn: string;
  summaryHi: string;
  descriptionEn: string;
  descriptionHi: string;
  materialsUsed?: string;
  dimensions?: string;
  durationText?: string;
  coverImageUrl: string;
  beforeImageUrl?: string;
  afterImageUrl?: string;
  isGenuineCompleted: boolean;
  featured: boolean;
  published: boolean;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PricingRate {
  id: string;
  categoryKey: string;
  nameEn: string;
  nameHi: string;
  unitEn: string;
  unitHi: string;
  rateInr: number;
  additionalChargeLabelEn?: string;
  additionalChargeLabelHi?: string;
  additionalChargeInr: number;
  notesEn?: string;
  notesHi?: string;
  active: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  enquiryId?: string;
  customerId?: string;
  customerName: string;
  customerMobile: string;
  customerEmail?: string;
  customerCity?: string;
  customerAddress?: string;
  furnitureDescription: string;
  measurements: string;
  material: string;
  quantity: number;
  unitLabel: string;
  rateInr: number;
  additionalChargesLabel?: string;
  additionalChargesInr: number;
  totalAmountInr: number;
  validityDays: number;
  termsText: string;
  status: QuotationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  city: string;
  projectType: string;
  rating: number;
  commentEn: string;
  commentHi?: string;
  isGenuine: boolean;
  approved: boolean;
  createdAt: string;
}

export interface SiteSettings {
  businessName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  serviceAreas: string;
  businessHours: string;
  googleMapsUrl: string;
  googleBusinessProfileUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  gscMetaVerification: string;
  gscHtmlFilename: string;
  gscDnsTxtToken: string;
  canonicalBaseUrl: string;
  localSeoHeadlineEn: string;
  localSeoHeadlineHi: string;
  detailsVerified: boolean;
  updatedAt: string;
}

export interface AnalyticsEvent {
  id: string;
  eventType: 'page_view' | 'enquiry_submit' | 'whatsapp_click' | 'call_click' | 'calculator_use';
  path: string;
  referrerHost?: string;
  deviceCategory: 'mobile' | 'tablet' | 'desktop';
  language: Language;
  sessionId: string;
  createdAt: string;
}

export interface SeoDiagnosticCheck {
  id: string;
  category: string;
  target: string;
  status: 'PASS' | 'WARNING' | 'FAIL';
  message: string;
  recommendation?: string;
}

export interface GscPerformanceReport {
  configured: boolean;
  reason?: string;
  setupSteps?: string[];
  siteUrl?: string;
  dateRange?: { startDate: string; endDate: string };
  totals?: {
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  };
  topQueries?: Array<{ query: string; clicks: number; impressions: number; ctr: number; position: number }>;
  topPages?: Array<{ page: string; clicks: number; impressions: number; ctr: number; position: number }>;
}
