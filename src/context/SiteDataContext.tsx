import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  DEFAULT_GALLERY,
  DEFAULT_PRICING_RATES,
  DEFAULT_PROJECTS,
  DEFAULT_PUBLIC_SETTINGS,
  DEFAULT_SERVICES,
} from '../data/defaultCatalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  GalleryItem,
  Language,
  PricingRate,
  ProjectItem,
  ReviewItem,
  ServiceItem,
  SiteSettings,
} from '../types/furniture';

interface SiteDataContextValue {
  services: ServiceItem[];
  gallery: GalleryItem[];
  projects: ProjectItem[];
  pricing: PricingRate[];
  reviews: ReviewItem[];
  settings: SiteSettings;
  loading: boolean;
  isUsingCatalogDefaults: boolean;
  refreshPublicData: () => Promise<void>;
  trackEvent: (
    eventType: 'page_view' | 'enquiry_submit' | 'whatsapp_click' | 'call_click' | 'calculator_use',
    path: string,
    language: Language
  ) => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

function tsToIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return new Date().toISOString();
}

function getSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem('fv_sid');
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) return existing;
    const generated = `fv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem('fv_sid', generated);
    return generated;
  } catch {
    return `fv_${Date.now().toString(36)}_anon`;
  }
}

function getDeviceCategory(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export const SiteDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);
  const [pricing, setPricing] = useState<PricingRate[]>(DEFAULT_PRICING_RATES);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_PUBLIC_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [isUsingCatalogDefaults, setIsUsingCatalogDefaults] = useState(true);

  const refreshPublicData = useCallback(async () => {
    setLoading(true);
    try {
      const [servicesSnap, gallerySnap, projectsSnap, pricingSnap, reviewsSnap, settingsSnap] =
        await Promise.all([
          getDocs(query(collection(db, 'services'), where('published', '==', true))).catch((err) => {
            handleFirestoreError(err, OperationType.LIST, 'services');
          }),
          getDocs(query(collection(db, 'gallery'), where('published', '==', true))).catch((err) => {
            handleFirestoreError(err, OperationType.LIST, 'gallery');
          }),
          getDocs(query(collection(db, 'projects'), where('published', '==', true))).catch((err) => {
            handleFirestoreError(err, OperationType.LIST, 'projects');
          }),
          getDocs(query(collection(db, 'pricing'), where('active', '==', true))).catch((err) => {
            handleFirestoreError(err, OperationType.LIST, 'pricing');
          }),
          getDocs(
            query(
              collection(db, 'reviews'),
              where('approved', '==', true),
              where('isGenuine', '==', true)
            )
          ).catch((err) => {
            handleFirestoreError(err, OperationType.LIST, 'reviews');
          }),
          getDoc(doc(db, 'settings', 'public')).catch((err) => {
            handleFirestoreError(err, OperationType.GET, 'settings/public');
          }),
        ]);

      const dbServices: ServiceItem[] = servicesSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            slug: String(data.slug || d.id),
            titleEn: String(data.titleEn || ''),
            titleHi: String(data.titleHi || ''),
            shortDescEn: String(data.shortDescEn || ''),
            shortDescHi: String(data.shortDescHi || ''),
            descriptionEn: String(data.descriptionEn || ''),
            descriptionHi: String(data.descriptionHi || ''),
            imageUrl: String(data.imageUrl || ''),
            featuresEn: Array.isArray(data.featuresEn) ? data.featuresEn.map(String) : [],
            featuresHi: Array.isArray(data.featuresHi) ? data.featuresHi.map(String) : [],
            designOptionsEn: Array.isArray(data.designOptionsEn) ? data.designOptionsEn.map(String) : [],
            designOptionsHi: Array.isArray(data.designOptionsHi) ? data.designOptionsHi.map(String) : [],
            materialsEn: Array.isArray(data.materialsEn) ? data.materialsEn.map(String) : [],
            materialsHi: Array.isArray(data.materialsHi) ? data.materialsHi.map(String) : [],
            startingRateTextEn: data.startingRateTextEn ? String(data.startingRateTextEn) : undefined,
            startingRateTextHi: data.startingRateTextHi ? String(data.startingRateTextHi) : undefined,
            seoTitle: data.seoTitle ? String(data.seoTitle) : undefined,
            seoDescription: data.seoDescription ? String(data.seoDescription) : undefined,
            sortOrder: Number(data.sortOrder ?? 99),
            featured: Boolean(data.featured),
            published: Boolean(data.published),
            createdAt: tsToIso(data.createdAt),
            updatedAt: tsToIso(data.updatedAt),
          };
        })
        .sort((a, b) => a.sortOrder - b.sortOrder);

      const dbGallery: GalleryItem[] = gallerySnap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            titleEn: String(data.titleEn || ''),
            titleHi: String(data.titleHi || ''),
            category: String(data.category || ''),
            imageUrl: String(data.imageUrl || ''),
            altTextEn: String(data.altTextEn || ''),
            altTextHi: data.altTextHi ? String(data.altTextHi) : undefined,
            captionEn: data.captionEn ? String(data.captionEn) : undefined,
            captionHi: data.captionHi ? String(data.captionHi) : undefined,
            published: Boolean(data.published),
            sortOrder: Number(data.sortOrder ?? 99),
            createdAt: tsToIso(data.createdAt),
            updatedAt: tsToIso(data.updatedAt),
          };
        })
        .sort((a, b) => a.sortOrder - b.sortOrder);

      const dbProjects: ProjectItem[] = projectsSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          slug: String(data.slug || d.id),
          titleEn: String(data.titleEn || ''),
          titleHi: String(data.titleHi || ''),
          category: String(data.category || ''),
          location: String(data.location || ''),
          summaryEn: String(data.summaryEn || ''),
          summaryHi: String(data.summaryHi || ''),
          descriptionEn: String(data.descriptionEn || ''),
          descriptionHi: String(data.descriptionHi || ''),
          materialsUsed: data.materialsUsed ? String(data.materialsUsed) : undefined,
          dimensions: data.dimensions ? String(data.dimensions) : undefined,
          durationText: data.durationText ? String(data.durationText) : undefined,
          coverImageUrl: String(data.coverImageUrl || ''),
          beforeImageUrl: data.beforeImageUrl ? String(data.beforeImageUrl) : undefined,
          afterImageUrl: data.afterImageUrl ? String(data.afterImageUrl) : undefined,
          isGenuineCompleted: Boolean(data.isGenuineCompleted),
          featured: Boolean(data.featured),
          published: Boolean(data.published),
          seoTitle: data.seoTitle ? String(data.seoTitle) : undefined,
          seoDescription: data.seoDescription ? String(data.seoDescription) : undefined,
          createdAt: tsToIso(data.createdAt),
          updatedAt: tsToIso(data.updatedAt),
        };
      });

      const dbPricing: PricingRate[] = pricingSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            categoryKey: String(data.categoryKey || d.id),
            nameEn: String(data.nameEn || ''),
            nameHi: String(data.nameHi || ''),
            unitEn: String(data.unitEn || ''),
            unitHi: String(data.unitHi || ''),
            rateInr: Number(data.rateInr || 0),
            additionalChargeLabelEn: data.additionalChargeLabelEn ? String(data.additionalChargeLabelEn) : undefined,
            additionalChargeLabelHi: data.additionalChargeLabelHi ? String(data.additionalChargeLabelHi) : undefined,
            additionalChargeInr: Number(data.additionalChargeInr || 0),
            notesEn: data.notesEn ? String(data.notesEn) : undefined,
            notesHi: data.notesHi ? String(data.notesHi) : undefined,
            active: Boolean(data.active),
            sortOrder: Number(data.sortOrder ?? 99),
            updatedAt: tsToIso(data.updatedAt),
          };
        })
        .sort((a, b) => a.sortOrder - b.sortOrder);

      const dbReviews: ReviewItem[] = reviewsSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          customerName: String(data.customerName || ''),
          city: String(data.city || ''),
          projectType: String(data.projectType || ''),
          rating: Number(data.rating || 5),
          commentEn: String(data.commentEn || ''),
          commentHi: data.commentHi ? String(data.commentHi) : undefined,
          isGenuine: Boolean(data.isGenuine),
          approved: Boolean(data.approved),
          createdAt: tsToIso(data.createdAt),
        };
      });

      const hasFirestoreCatalog = dbServices.length > 0 || dbPricing.length > 0;
      setIsUsingCatalogDefaults(!hasFirestoreCatalog);

      setServices(dbServices.length > 0 ? dbServices : DEFAULT_SERVICES);
      setGallery(dbGallery.length > 0 ? dbGallery : DEFAULT_GALLERY);
      setProjects(dbProjects.length > 0 ? dbProjects : DEFAULT_PROJECTS);
      setPricing(dbPricing.length > 0 ? dbPricing : DEFAULT_PRICING_RATES);
      setReviews(dbReviews);

      if (settingsSnap.exists()) {
        const s = settingsSnap.data();
        setSettings({
          ...DEFAULT_PUBLIC_SETTINGS,
          businessName: String(s.businessName || DEFAULT_PUBLIC_SETTINGS.businessName),
          tagline: String(s.tagline || DEFAULT_PUBLIC_SETTINGS.tagline),
          phone: String(s.phone || DEFAULT_PUBLIC_SETTINGS.phone),
          whatsappNumber: String(s.whatsappNumber || ''),
          email: String(s.email || DEFAULT_PUBLIC_SETTINGS.email),
          address: String(s.address || DEFAULT_PUBLIC_SETTINGS.address),
          serviceAreas: String(s.serviceAreas || DEFAULT_PUBLIC_SETTINGS.serviceAreas),
          businessHours: String(s.businessHours || DEFAULT_PUBLIC_SETTINGS.businessHours),
          googleMapsUrl: String(s.googleMapsUrl || DEFAULT_PUBLIC_SETTINGS.googleMapsUrl),
          googleBusinessProfileUrl: String(s.googleBusinessProfileUrl || ''),
          instagramUrl: String(s.instagramUrl || ''),
          facebookUrl: String(s.facebookUrl || ''),
          youtubeUrl: String(s.youtubeUrl || ''),
          gscMetaVerification: String(s.gscMetaVerification || ''),
          gscHtmlFilename: String(s.gscHtmlFilename || ''),
          gscDnsTxtToken: String(s.gscDnsTxtToken || ''),
          canonicalBaseUrl: String(s.canonicalBaseUrl || ''),
          localSeoHeadlineEn: String(s.localSeoHeadlineEn || DEFAULT_PUBLIC_SETTINGS.localSeoHeadlineEn),
          localSeoHeadlineHi: String(s.localSeoHeadlineHi || DEFAULT_PUBLIC_SETTINGS.localSeoHeadlineHi),
          detailsVerified: Boolean(s.detailsVerified),
          updatedAt: tsToIso(s.updatedAt),
        });
      }
    } catch (err) {
      console.error('Public data fetch warning:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  const trackEvent = useCallback(
    async (
      eventType: 'page_view' | 'enquiry_submit' | 'whatsapp_click' | 'call_click' | 'calculator_use',
      path: string,
      language: Language
    ) => {
      try {
        if (path.startsWith('/admin')) return;
        const eventId = `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
        let referrerHost = '';
        try {
          if (document.referrer) {
            referrerHost = new URL(document.referrer).hostname.slice(0, 150);
          }
        } catch {
          referrerHost = '';
        }
        await setDoc(doc(db, 'analytics', eventId), {
          eventType,
          path: path.slice(0, 230),
          referrerHost,
          deviceCategory: getDeviceCategory(),
          language,
          sessionId: getSessionId(),
          createdAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking privacy-conscious telemetry
      }
    },
    []
  );

  return (
    <SiteDataContext.Provider
      value={{
        services,
        gallery,
        projects,
        pricing,
        reviews,
        settings,
        loading,
        isUsingCatalogDefaults,
        refreshPublicData,
        trackEvent,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
};

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used within SiteDataProvider');
  return ctx;
}
