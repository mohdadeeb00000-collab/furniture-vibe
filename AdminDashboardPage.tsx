import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, doc, getDocs, serverTimestamp, setDoc, type Timestamp } from 'firebase/firestore';
import {
  BarChart3,
  Calculator,
  DatabaseBackup,
  FileText,
  FolderKanban,
  Globe,
  Image,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  Settings,
  Users,
  Wrench,
  Inbox,
} from 'lucide-react';
import { Logo } from '../../components/Logo';
import { SeoHead } from '../../components/SeoHead';
import { useAuth } from '../../context/AuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import {
  DEFAULT_GALLERY,
  DEFAULT_PRICING_RATES,
  DEFAULT_PROJECTS,
  DEFAULT_PUBLIC_SETTINGS,
  DEFAULT_SERVICES,
} from '../../data/defaultCatalog';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import type {
  AnalyticsEvent,
  Customer,
  Enquiry,
  GalleryItem,
  PricingRate,
  ProjectItem,
  Quotation,
  ReviewItem,
  ServiceItem,
} from '../../types/furniture';
import { CustomersPanel, EnquiriesPanel, OverviewPanel, QuotationsPanel } from './AdminCrmPanels';
import {
  GalleryAdminPanel,
  PricingAdminPanel,
  ProjectsAdminPanel,
  ReviewsAdminPanel,
  ServicesAdminPanel,
} from './AdminCatalogPanels';
import {
  AnalyticsPanel,
  BackupExportPanel,
  SeoManagementPanel,
  WebsiteSettingsPanel,
} from './AdminSeoAnalyticsPanels';

function tsIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return new Date().toISOString();
}

const NAV_TABS = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Enquiry Management', icon: Inbox },
  { id: 'customers', label: 'Customer Management', icon: Users },
  { id: 'services', label: 'Services Management', icon: Wrench },
  { id: 'gallery', label: 'Gallery Management', icon: Image },
  { id: 'projects', label: 'Project Management', icon: FolderKanban },
  { id: 'pricing', label: 'Pricing Management', icon: Calculator },
  { id: 'quotations', label: 'Quotation Management', icon: FileText },
  { id: 'reviews', label: 'Reviews Management', icon: MessageSquareQuote },
  { id: 'seo', label: 'SEO & Diagnostics', icon: Globe },
  { id: 'analytics', label: 'Website Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Website Settings', icon: Settings },
  { id: 'backup', label: 'Backup & Export', icon: DatabaseBackup },
] as const;

export const AdminDashboardPage: React.FC = () => {
  const { user, isAdmin, loading: authLoading, logout, getIdToken } = useAuth();
  const { settings, refreshPublicData, isUsingCatalogDefaults } = useSiteData();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [pricing, setPricing] = useState<PricingRate[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [analyticsEvents, setAnalyticsEvents] = useState<AnalyticsEvent[]>([]);
  const [draftEnquiryForQuote, setDraftEnquiryForQuote] = useState<Enquiry | null>(null);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) {
      navigate('/admin/login', { replace: true });
    }
  }, [authLoading, user, isAdmin, navigate]);

  const loadAdminData = useCallback(async () => {
    if (!user || !isAdmin) return;
    setDataLoading(true);
    try {
      const [enqSnap, custSnap, svcSnap, galSnap, projSnap, priceSnap, qtSnap, revSnap, anaSnap] =
        await Promise.all([
          getDocs(collection(db, 'enquiries')).catch((e) => handleFirestoreError(e, OperationType.LIST, 'enquiries')),
          getDocs(collection(db, 'customers')).catch((e) => handleFirestoreError(e, OperationType.LIST, 'customers')),
          getDocs(collection(db, 'services')).catch((e) => handleFirestoreError(e, OperationType.LIST, 'services')),
          getDocs(collection(db, 'gallery')).catch((e) => handleFirestoreError(e, OperationType.LIST, 'gallery')),
          getDocs(collection(db, 'projects')).catch((e) => handleFirestoreError(e, OperationType.LIST, 'projects')),
          getDocs(collection(db, 'pricing')).catch((e) => handleFirestoreError(e, OperationType.LIST, 'pricing')),
          getDocs(collection(db, 'quotations')).catch((e) => handleFirestoreError(e, OperationType.LIST, 'quotations')),
          getDocs(collection(db, 'reviews')).catch((e) => handleFirestoreError(e, OperationType.LIST, 'reviews')),
          getDocs(collection(db, 'analytics')).catch((e) => handleFirestoreError(e, OperationType.LIST, 'analytics')),
        ]);

      setEnquiries(
        enqSnap.docs
          .map((d) => {
            const x = d.data();
            return {
              id: d.id,
              enquiryCode: String(x.enquiryCode || ''),
              name: String(x.name || ''),
              mobile: String(x.mobile || ''),
              email: x.email ? String(x.email) : undefined,
              city: String(x.city || ''),
              address: x.address ? String(x.address) : undefined,
              category: String(x.category || ''),
              measurements: x.measurements ? String(x.measurements) : undefined,
              materialPreference: x.materialPreference ? String(x.materialPreference) : undefined,
              budget: x.budget ? String(x.budget) : undefined,
              referenceImageUrl: x.referenceImageUrl ? String(x.referenceImageUrl) : undefined,
              requirements: x.requirements ? String(x.requirements) : undefined,
              status: (x.status || 'New') as Enquiry['status'],
              sourcePage: x.sourcePage ? String(x.sourcePage) : undefined,
              internalNotes: x.internalNotes ? String(x.internalNotes) : undefined,
              customerId: x.customerId ? String(x.customerId) : undefined,
              createdAt: tsIso(x.createdAt),
              updatedAt: tsIso(x.updatedAt),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      );

      setCustomers(
        custSnap.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            name: String(x.name || ''),
            mobile: String(x.mobile || ''),
            email: x.email ? String(x.email) : undefined,
            city: String(x.city || ''),
            address: x.address ? String(x.address) : undefined,
            notes: x.notes ? String(x.notes) : undefined,
            totalEnquiries: Number(x.totalEnquiries || 0),
            createdAt: tsIso(x.createdAt),
            updatedAt: tsIso(x.updatedAt),
          };
        })
      );

      setServices(
        svcSnap.docs
          .map((d) => {
            const x = d.data();
            return {
              id: d.id,
              slug: String(x.slug || d.id),
              titleEn: String(x.titleEn || ''),
              titleHi: String(x.titleHi || ''),
              shortDescEn: String(x.shortDescEn || ''),
              shortDescHi: String(x.shortDescHi || ''),
              descriptionEn: String(x.descriptionEn || ''),
              descriptionHi: String(x.descriptionHi || ''),
              imageUrl: String(x.imageUrl || ''),
              featuresEn: Array.isArray(x.featuresEn) ? x.featuresEn.map(String) : [],
              featuresHi: Array.isArray(x.featuresHi) ? x.featuresHi.map(String) : [],
              designOptionsEn: Array.isArray(x.designOptionsEn) ? x.designOptionsEn.map(String) : [],
              designOptionsHi: Array.isArray(x.designOptionsHi) ? x.designOptionsHi.map(String) : [],
              materialsEn: Array.isArray(x.materialsEn) ? x.materialsEn.map(String) : [],
              materialsHi: Array.isArray(x.materialsHi) ? x.materialsHi.map(String) : [],
              startingRateTextEn: x.startingRateTextEn ? String(x.startingRateTextEn) : undefined,
              startingRateTextHi: x.startingRateTextHi ? String(x.startingRateTextHi) : undefined,
              seoTitle: x.seoTitle ? String(x.seoTitle) : undefined,
              seoDescription: x.seoDescription ? String(x.seoDescription) : undefined,
              sortOrder: Number(x.sortOrder ?? 99),
              featured: Boolean(x.featured),
              published: Boolean(x.published),
              createdAt: tsIso(x.createdAt),
              updatedAt: tsIso(x.updatedAt),
            };
          })
          .sort((a, b) => a.sortOrder - b.sortOrder)
      );

      setGallery(
        galSnap.docs
          .map((d) => {
            const x = d.data();
            return {
              id: d.id,
              titleEn: String(x.titleEn || ''),
              titleHi: String(x.titleHi || ''),
              category: String(x.category || ''),
              imageUrl: String(x.imageUrl || ''),
              altTextEn: String(x.altTextEn || ''),
              altTextHi: x.altTextHi ? String(x.altTextHi) : undefined,
              captionEn: x.captionEn ? String(x.captionEn) : undefined,
              captionHi: x.captionHi ? String(x.captionHi) : undefined,
              published: Boolean(x.published),
              sortOrder: Number(x.sortOrder ?? 99),
              createdAt: tsIso(x.createdAt),
              updatedAt: tsIso(x.updatedAt),
            };
          })
          .sort((a, b) => a.sortOrder - b.sortOrder)
      );

      setProjects(
        projSnap.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            slug: String(x.slug || d.id),
            titleEn: String(x.titleEn || ''),
            titleHi: String(x.titleHi || ''),
            category: String(x.category || ''),
            location: String(x.location || ''),
            summaryEn: String(x.summaryEn || ''),
            summaryHi: String(x.summaryHi || ''),
            descriptionEn: String(x.descriptionEn || ''),
            descriptionHi: String(x.descriptionHi || ''),
            materialsUsed: x.materialsUsed ? String(x.materialsUsed) : undefined,
            dimensions: x.dimensions ? String(x.dimensions) : undefined,
            durationText: x.durationText ? String(x.durationText) : undefined,
            coverImageUrl: String(x.coverImageUrl || ''),
            beforeImageUrl: x.beforeImageUrl ? String(x.beforeImageUrl) : undefined,
            afterImageUrl: x.afterImageUrl ? String(x.afterImageUrl) : undefined,
            isGenuineCompleted: Boolean(x.isGenuineCompleted),
            featured: Boolean(x.featured),
            published: Boolean(x.published),
            createdAt: tsIso(x.createdAt),
            updatedAt: tsIso(x.updatedAt),
          };
        })
      );

      setPricing(
        priceSnap.docs
          .map((d) => {
            const x = d.data();
            return {
              id: d.id,
              categoryKey: String(x.categoryKey || d.id),
              nameEn: String(x.nameEn || ''),
              nameHi: String(x.nameHi || ''),
              unitEn: String(x.unitEn || ''),
              unitHi: String(x.unitHi || ''),
              rateInr: Number(x.rateInr || 0),
              additionalChargeLabelEn: x.additionalChargeLabelEn ? String(x.additionalChargeLabelEn) : undefined,
              additionalChargeLabelHi: x.additionalChargeLabelHi ? String(x.additionalChargeLabelHi) : undefined,
              additionalChargeInr: Number(x.additionalChargeInr || 0),
              notesEn: x.notesEn ? String(x.notesEn) : undefined,
              notesHi: x.notesHi ? String(x.notesHi) : undefined,
              active: Boolean(x.active),
              sortOrder: Number(x.sortOrder ?? 99),
              updatedAt: tsIso(x.updatedAt),
            };
          })
          .sort((a, b) => a.sortOrder - b.sortOrder)
      );

      setQuotations(
        qtSnap.docs
          .map((d) => {
            const x = d.data();
            return {
              id: d.id,
              quotationNumber: String(x.quotationNumber || ''),
              enquiryId: x.enquiryId ? String(x.enquiryId) : undefined,
              customerId: x.customerId ? String(x.customerId) : undefined,
              customerName: String(x.customerName || ''),
              customerMobile: String(x.customerMobile || ''),
              customerEmail: x.customerEmail ? String(x.customerEmail) : undefined,
              customerCity: x.customerCity ? String(x.customerCity) : undefined,
              customerAddress: x.customerAddress ? String(x.customerAddress) : undefined,
              furnitureDescription: String(x.furnitureDescription || ''),
              measurements: String(x.measurements || ''),
              material: String(x.material || ''),
              quantity: Number(x.quantity || 1),
              unitLabel: String(x.unitLabel || ''),
              rateInr: Number(x.rateInr || 0),
              additionalChargesLabel: x.additionalChargesLabel ? String(x.additionalChargesLabel) : undefined,
              additionalChargesInr: Number(x.additionalChargesInr || 0),
              totalAmountInr: Number(x.totalAmountInr || 0),
              validityDays: Number(x.validityDays || 15),
              termsText: String(x.termsText || ''),
              status: (x.status || 'Draft') as Quotation['status'],
              createdAt: tsIso(x.createdAt),
              updatedAt: tsIso(x.updatedAt),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      );

      setReviews(
        revSnap.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            customerName: String(x.customerName || ''),
            city: String(x.city || ''),
            projectType: String(x.projectType || ''),
            rating: Number(x.rating || 5),
            commentEn: String(x.commentEn || ''),
            commentHi: x.commentHi ? String(x.commentHi) : undefined,
            isGenuine: Boolean(x.isGenuine),
            approved: Boolean(x.approved),
            createdAt: tsIso(x.createdAt),
          };
        })
      );

      setAnalyticsEvents(
        anaSnap.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            eventType: (x.eventType || 'page_view') as AnalyticsEvent['eventType'],
            path: String(x.path || '/'),
            referrerHost: x.referrerHost ? String(x.referrerHost) : undefined,
            deviceCategory: (x.deviceCategory || 'desktop') as AnalyticsEvent['deviceCategory'],
            language: (x.language || 'en') as AnalyticsEvent['language'],
            sessionId: String(x.sessionId || ''),
            createdAt: tsIso(x.createdAt),
          };
        })
      );
    } finally {
      setDataLoading(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleRefreshAll = async () => {
    await Promise.all([loadAdminData(), refreshPublicData()]);
  };

  const handleSeedCatalog = async () => {
    try {
      await Promise.all([
        ...DEFAULT_SERVICES.map((s) =>
          setDoc(doc(db, 'services', s.id), {
            ...s,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        ),
        ...DEFAULT_PRICING_RATES.map((r) =>
          setDoc(doc(db, 'pricing', r.id), {
            ...r,
            updatedAt: serverTimestamp(),
          })
        ),
        ...DEFAULT_GALLERY.map((g) =>
          setDoc(doc(db, 'gallery', g.id), {
            ...g,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        ),
        ...DEFAULT_PROJECTS.map((p) =>
          setDoc(doc(db, 'projects', p.id), {
            ...p,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        ),
        setDoc(doc(db, 'settings', 'public'), {
          ...DEFAULT_PUBLIC_SETTINGS,
          updatedAt: serverTimestamp(),
        }),
      ]);
      await handleRefreshAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'seedCatalog');
    }
  };

  if (authLoading || !user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F4F0E8] flex items-center justify-center text-sm text-[#252522]">
        Verifying administrator access...
      </div>
    );
  }

  return (
    <>
      <SeoHead title="Admin Console | Furniture Vibe" description="Private admin workspace" noindex />
      <div className="min-h-screen bg-[#F4F0E8] text-[#252522] flex flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="lg:w-64 bg-[#252522] text-[#F4F0E8] shrink-0 flex flex-col">
          <div className="p-5 border-b border-[#F4F0E8]/10 flex items-center justify-between">
            <Logo inverted />
          </div>

          <nav aria-label="Admin Modules" className="flex-1 p-3 space-y-1 overflow-y-auto">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer text-left ${
                    active
                      ? 'bg-[#C5A77D] text-[#252522] font-semibold'
                      : 'text-[#F4F0E8]/80 hover:bg-[#34342E] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-[#F4F0E8]/10 space-y-2 text-xs">
            <p className="text-[#C5A77D] truncate">{user.email}</p>
            <div className="flex items-center justify-between gap-2">
              <Link to="/" className="text-[#F4F0E8]/75 hover:text-white underline">
                Public Site
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-1 text-[#F4F0E8]/80 hover:text-white cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="bg-white border-b border-[#252522]/10 px-6 py-4 flex items-center justify-between gap-4">
            <h1 className="font-display text-2xl font-semibold text-[#252522]">
              {NAV_TABS.find((t) => t.id === activeTab)?.label}
            </h1>
            <button
              type="button"
              onClick={() => void handleRefreshAll()}
              className="px-3.5 py-1.5 border border-[#252522]/20 rounded-lg text-xs font-semibold hover:bg-[#F4F0E8] cursor-pointer"
            >
              {dataLoading ? 'Refreshing...' : 'Refresh Data'}
            </button>
          </header>

          <main className="p-6 max-w-6xl w-full mx-auto">
            {activeTab === 'overview' && (
              <OverviewPanel
                enquiries={enquiries}
                customers={customers}
                projects={projects}
                quotations={quotations}
                isCatalogEmpty={isUsingCatalogDefaults && services.length === 0}
                onSeedCatalog={handleSeedCatalog}
                onNavigateTab={setActiveTab}
              />
            )}
            {activeTab === 'enquiries' && (
              <EnquiriesPanel
                enquiries={enquiries}
                onRefresh={handleRefreshAll}
                onCreateQuotationFromEnquiry={(enq) => {
                  setDraftEnquiryForQuote(enq);
                  setActiveTab('quotations');
                }}
              />
            )}
            {activeTab === 'customers' && (
              <CustomersPanel
                customers={customers}
                enquiries={enquiries}
                quotations={quotations}
                onRefresh={handleRefreshAll}
              />
            )}
            {activeTab === 'services' && (
              <ServicesAdminPanel services={services} onRefresh={handleRefreshAll} />
            )}
            {activeTab === 'gallery' && (
              <GalleryAdminPanel gallery={gallery} getIdToken={getIdToken} onRefresh={handleRefreshAll} />
            )}
            {activeTab === 'projects' && (
              <ProjectsAdminPanel projects={projects} getIdToken={getIdToken} onRefresh={handleRefreshAll} />
            )}
            {activeTab === 'pricing' && (
              <PricingAdminPanel pricing={pricing} onRefresh={handleRefreshAll} />
            )}
            {activeTab === 'quotations' && (
              <QuotationsPanel
                quotations={quotations}
                settings={settings}
                draftFromEnquiry={draftEnquiryForQuote}
                onClearDraft={() => setDraftEnquiryForQuote(null)}
                onRefresh={handleRefreshAll}
              />
            )}
            {activeTab === 'reviews' && (
              <ReviewsAdminPanel reviews={reviews} onRefresh={handleRefreshAll} />
            )}
            {activeTab === 'seo' && (
              <SeoManagementPanel settings={settings} getIdToken={getIdToken} onRefresh={handleRefreshAll} />
            )}
            {activeTab === 'analytics' && (
              <AnalyticsPanel events={analyticsEvents} enquiries={enquiries} />
            )}
            {activeTab === 'settings' && (
              <WebsiteSettingsPanel settings={settings} onRefresh={handleRefreshAll} />
            )}
            {activeTab === 'backup' && (
              <BackupExportPanel
                data={{
                  enquiries,
                  customers,
                  services,
                  gallery,
                  projects,
                  pricing,
                  quotations,
                  reviews,
                  settings,
                }}
              />
            )}
          </main>
        </div>
      </div>
    </>
  );
};
