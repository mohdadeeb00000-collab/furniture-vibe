import React, { useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Activity, CheckCircle2, AlertTriangle, XCircle, Download, RefreshCw } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import type {
  AnalyticsEvent,
  Customer,
  Enquiry,
  GalleryItem,
  GscPerformanceReport,
  PricingRate,
  ProjectItem,
  Quotation,
  ReviewItem,
  SeoDiagnosticCheck,
  ServiceItem,
  SiteSettings,
} from '../../types/furniture';

export const SeoManagementPanel: React.FC<{
  settings: SiteSettings;
  getIdToken: () => Promise<string | null>;
  onRefresh: () => Promise<void>;
}> = ({ settings, getIdToken, onRefresh }) => {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [diagnostics, setDiagnostics] = useState<SeoDiagnosticCheck[] | null>(null);
  const [diagLoading, setDiagLoading] = useState(false);
  const [gscReport, setGscReport] = useState<GscPerformanceReport | null>(null);
  const [gscLoading, setGscLoading] = useState(false);

  React.useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const payload = {
        ...form,
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'settings', 'public'), payload, { merge: true });

      const token = await getIdToken();
      await fetch('/api/seo/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          gscMetaVerification: form.gscMetaVerification,
          gscHtmlFilename: form.gscHtmlFilename,
          canonicalBaseUrl: form.canonicalBaseUrl,
        }),
      });
      await onRefresh();
      setSavedMsg('SEO verification settings saved and synced.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/public');
    } finally {
      setSaving(false);
    }
  };

  const runDiagnostics = async () => {
    setDiagLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/seo/diagnostics', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = (await res.json()) as { checks?: SeoDiagnosticCheck[] };
      setDiagnostics(json.checks || []);
    } finally {
      setDiagLoading(false);
    }
  };

  const fetchGsc = async () => {
    setGscLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/gsc/performance', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = (await res.json()) as GscPerformanceReport;
      setGscReport(json);
    } finally {
      setGscLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Search Console Verification & Canonical Base URL */}
      <form onSubmit={handleSaveSeo} className="bg-white border border-[#252522]/10 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#252522]">
            Google Search Console Verification & Sitemap Sync
          </h2>
          <p className="text-xs text-[#252522]/70 mt-1">
            Configure DNS TXT, HTML meta verification, or HTML verification file serving for Google Search Console.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Canonical Production URL</label>
            <input
              type="url"
              placeholder="https://furniturevibe.in"
              value={form.canonicalBaseUrl || ''}
              onChange={(e) => setForm({ ...form, canonicalBaseUrl: e.target.value })}
              className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">HTML Meta Verification Content</label>
            <input
              placeholder="Verification token from <meta name='google-site-verification' content='...'>"
              value={form.gscMetaVerification || ''}
              onChange={(e) => setForm({ ...form, gscMetaVerification: e.target.value })}
              className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">HTML Verification Filename</label>
            <input
              placeholder="e.g., google1234567890abcdef.html"
              value={form.gscHtmlFilename || ''}
              onChange={(e) => setForm({ ...form, gscHtmlFilename: e.target.value })}
              className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">DNS TXT Verification Record (Reference)</label>
            <input
              placeholder="google-site-verification=..."
              value={form.gscDnsTxtToken || ''}
              onChange={(e) => setForm({ ...form, gscDnsTxtToken: e.target.value })}
              className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm font-mono"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save SEO Verification'}
          </button>
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-[#76563B] hover:underline">
            Inspect /sitemap.xml
          </a>
          <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-[#76563B] hover:underline">
            Inspect /robots.txt
          </a>
          {savedMsg && <span className="text-xs text-[#76563B] font-medium">{savedMsg}</span>}
        </div>
      </form>

      {/* 2. Automated SEO Diagnostics Runner */}
      <div className="bg-white border border-[#252522]/10 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#252522]">
              Automated Technical SEO Diagnostics
            </h2>
            <p className="text-xs text-[#252522]/70 mt-1">
              Audits live HTTP status codes, titles, descriptions, canonicals, noindex directives, sitemap.xml, robots.txt, and JSON-LD structured data.
            </p>
          </div>
          <button
            type="button"
            disabled={diagLoading}
            onClick={() => void runDiagnostics()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${diagLoading ? 'animate-spin' : ''}`} />
            <span>{diagLoading ? 'Running Checks...' : 'Run Live SEO Audit'}</span>
          </button>
        </div>

        {diagnostics && (
          <div className="divide-y divide-[#252522]/10 border border-[#252522]/10 rounded-lg">
            {diagnostics.map((chk) => (
              <div key={chk.id} className="p-4 flex items-start justify-between gap-4 text-sm">
                <div className="flex items-start gap-3">
                  {chk.status === 'PASS' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  ) : chk.status === 'WARNING' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-semibold text-[#252522]">
                      {chk.category} · <span className="font-mono text-xs text-[#76563B]">{chk.target}</span>
                    </p>
                    <p className="text-xs text-[#252522]/80 mt-0.5">{chk.message}</p>
                    {chk.recommendation && (
                      <p className="text-xs text-[#76563B] mt-1">Fix: {chk.recommendation}</p>
                    )}
                  </div>
                </div>
                <span
                  className={`text-xs font-mono font-semibold shrink-0 ${
                    chk.status === 'PASS'
                      ? 'text-emerald-700'
                      : chk.status === 'WARNING'
                      ? 'text-amber-700'
                      : 'text-red-700'
                  }`}
                >
                  {chk.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Google Search Console API Integration */}
      <div className="bg-white border border-[#252522]/10 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#252522]">
              Google Search Console API Performance
            </h2>
            <p className="text-xs text-[#252522]/70 mt-1">
              Queries verified Google Search Console performance metrics using server-side credentials. Never displays simulated data.
            </p>
          </div>
          <button
            type="button"
            disabled={gscLoading}
            onClick={() => void fetchGsc()}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#252522]/20 text-xs font-semibold rounded-lg hover:bg-[#F4F0E8] cursor-pointer"
          >
            <Activity className="w-4 h-4 text-[#76563B]" />
            <span>{gscLoading ? 'Checking API...' : 'Load Search Console Data'}</span>
          </button>
        </div>

        {gscReport && !gscReport.configured && (
          <div className="bg-[#F4F0E8] border border-[#C5A77D] rounded-lg p-5 space-y-2 text-xs text-[#252522]">
            <p className="font-semibold">Status: Search Console API Not Configured</p>
            <p className="text-[#252522]/80">{gscReport.reason}</p>
            {gscReport.setupSteps && (
              <ol className="list-decimal list-inside space-y-1 pt-1 text-[#252522]/80">
                {gscReport.setupSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            )}
          </div>
        )}

        {gscReport && gscReport.configured && gscReport.totals && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 bg-[#F4F0E8]/60 rounded-lg">
                <p className="text-xs text-[#252522]/70">Clicks</p>
                <p className="font-mono text-2xl font-semibold tabular-nums">{gscReport.totals.clicks}</p>
              </div>
              <div className="p-4 bg-[#F4F0E8]/60 rounded-lg">
                <p className="text-xs text-[#252522]/70">Impressions</p>
                <p className="font-mono text-2xl font-semibold tabular-nums">{gscReport.totals.impressions}</p>
              </div>
              <div className="p-4 bg-[#F4F0E8]/60 rounded-lg">
                <p className="text-xs text-[#252522]/70">Average CTR</p>
                <p className="font-mono text-2xl font-semibold tabular-nums">{(gscReport.totals.ctr * 100).toFixed(2)}%</p>
              </div>
              <div className="p-4 bg-[#F4F0E8]/60 rounded-lg">
                <p className="text-xs text-[#252522]/70">Average Position</p>
                <p className="font-mono text-2xl font-semibold tabular-nums">{gscReport.totals.position.toFixed(1)}</p>
              </div>
            </div>

            {gscReport.topQueries && gscReport.topQueries.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-2">Top Search Queries</h3>
                <div className="border border-[#252522]/10 rounded-lg overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F4F0E8]/70">
                      <tr>
                        <th className="p-2.5">Query</th>
                        <th className="p-2.5 text-right">Clicks</th>
                        <th className="p-2.5 text-right">Impressions</th>
                        <th className="p-2.5 text-right">Position</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#252522]/10">
                      {gscReport.topQueries.map((q) => (
                        <tr key={q.query}>
                          <td className="p-2.5">{q.query}</td>
                          <td className="p-2.5 text-right font-mono tabular-nums">{q.clicks}</td>
                          <td className="p-2.5 text-right font-mono tabular-nums">{q.impressions}</td>
                          <td className="p-2.5 text-right font-mono tabular-nums">{q.position.toFixed(1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const AnalyticsPanel: React.FC<{
  events: AnalyticsEvent[];
  enquiries: Enquiry[];
}> = ({ events, enquiries }) => {
  const stats = useMemo(() => {
    const pageViews = events.filter((e) => e.eventType === 'page_view');
    const uniqueSessions = new Set(events.map((e) => e.sessionId)).size;
    const conversions = events.filter((e) => e.eventType === 'enquiry_submit').length || enquiries.length;

    const pageCounts = new Map<string, number>();
    const sourceCounts = new Map<string, number>();
    const deviceCounts = { mobile: 0, tablet: 0, desktop: 0 };
    const langCounts = { en: 0, hi: 0 };

    pageViews.forEach((e) => {
      pageCounts.set(e.path, (pageCounts.get(e.path) || 0) + 1);
      const src = e.referrerHost || 'Direct / Same-Origin';
      sourceCounts.set(src, (sourceCounts.get(src) || 0) + 1);
      deviceCounts[e.deviceCategory] = (deviceCounts[e.deviceCategory] || 0) + 1;
      langCounts[e.language] = (langCounts[e.language] || 0) + 1;
    });

    return {
      totalViews: pageViews.length,
      uniqueSessions,
      conversions,
      conversionRate: uniqueSessions > 0 ? ((conversions / uniqueSessions) * 100).toFixed(1) : '0.0',
      topPages: Array.from(pageCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8),
      sources: Array.from(sourceCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8),
      deviceCounts,
      langCounts,
    };
  }, [events, enquiries]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#252522]">
          Privacy-Conscious Website Analytics
        </h2>
        <p className="text-xs text-[#252522]/70 mt-1">
          Computed strictly from real verified Firestore telemetry events—zero simulated traffic or inferred personal demographics.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#252522]/10 rounded-xl p-5">
          <p className="text-xs text-[#252522]/65">Recorded Page Views</p>
          <p className="font-display text-3xl font-semibold tabular-nums mt-1">{stats.totalViews}</p>
        </div>
        <div className="bg-white border border-[#252522]/10 rounded-xl p-5">
          <p className="text-xs text-[#252522]/65">Unique Visitor Sessions</p>
          <p className="font-display text-3xl font-semibold tabular-nums mt-1">{stats.uniqueSessions}</p>
        </div>
        <div className="bg-white border border-[#252522]/10 rounded-xl p-5">
          <p className="text-xs text-[#252522]/65">Enquiry Conversions</p>
          <p className="font-display text-3xl font-semibold tabular-nums mt-1">{stats.conversions}</p>
        </div>
        <div className="bg-white border border-[#252522]/10 rounded-xl p-5">
          <p className="text-xs text-[#252522]/65">Session Conversion Rate</p>
          <p className="font-display text-3xl font-semibold tabular-nums mt-1">{stats.conversionRate}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-[#252522]/10 rounded-xl p-5">
          <h3 className="font-display text-xl font-semibold mb-3">Popular Pages</h3>
          {stats.topPages.length === 0 ? (
            <p className="text-xs text-[#252522]/65">No page views recorded yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {stats.topPages.map(([p, cnt]) => (
                <li key={p} className="flex justify-between border-b border-[#252522]/5 pb-1.5">
                  <span className="font-mono truncate max-w-[200px]">{p}</span>
                  <span className="font-mono tabular-nums font-semibold">{cnt}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-[#252522]/10 rounded-xl p-5">
          <h3 className="font-display text-xl font-semibold mb-3">Traffic Sources</h3>
          {stats.sources.length === 0 ? (
            <p className="text-xs text-[#252522]/65">No referrer data recorded yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {stats.sources.map(([src, cnt]) => (
                <li key={src} className="flex justify-between border-b border-[#252522]/5 pb-1.5">
                  <span className="truncate max-w-[200px]">{src}</span>
                  <span className="font-mono tabular-nums font-semibold">{cnt}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-[#252522]/10 rounded-xl p-5 space-y-4">
          <div>
            <h3 className="font-display text-xl font-semibold mb-2">Device Categories</h3>
            <ul className="space-y-1.5 text-xs">
              <li className="flex justify-between"><span>Mobile</span><span className="font-mono tabular-nums">{stats.deviceCounts.mobile}</span></li>
              <li className="flex justify-between"><span>Tablet</span><span className="font-mono tabular-nums">{stats.deviceCounts.tablet}</span></li>
              <li className="flex justify-between"><span>Desktop</span><span className="font-mono tabular-nums">{stats.deviceCounts.desktop}</span></li>
            </ul>
          </div>
          <div className="border-t border-[#252522]/10 pt-3">
            <h3 className="font-display text-lg font-semibold mb-2">Language Usage</h3>
            <ul className="space-y-1.5 text-xs">
              <li className="flex justify-between"><span>English (EN)</span><span className="font-mono tabular-nums">{stats.langCounts.en}</span></li>
              <li className="flex justify-between"><span>Hindi (HI)</span><span className="font-mono tabular-nums">{stats.langCounts.hi}</span></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export const WebsiteSettingsPanel: React.FC<{
  settings: SiteSettings;
  onRefresh: () => Promise<void>;
}> = ({ settings, onRefresh }) => {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  React.useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      await setDoc(
        doc(db, 'settings', 'public'),
        {
          businessName: form.businessName.slice(0, 120),
          tagline: form.tagline.slice(0, 120),
          phone: form.phone.slice(0, 30),
          whatsappNumber: form.whatsappNumber.slice(0, 30),
          email: form.email.slice(0, 160),
          address: form.address.slice(0, 400),
          serviceAreas: form.serviceAreas.slice(0, 400),
          businessHours: form.businessHours.slice(0, 200),
          googleMapsUrl: form.googleMapsUrl.slice(0, 500),
          googleBusinessProfileUrl: form.googleBusinessProfileUrl.slice(0, 500),
          instagramUrl: form.instagramUrl.slice(0, 300),
          facebookUrl: form.facebookUrl.slice(0, 300),
          youtubeUrl: form.youtubeUrl.slice(0, 300),
          localSeoHeadlineEn: form.localSeoHeadlineEn.slice(0, 240),
          localSeoHeadlineHi: form.localSeoHeadlineHi.slice(0, 300),
          detailsVerified: Boolean(form.detailsVerified),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      await onRefresh();
      setMsg('Website and Local SEO settings updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/public');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white border border-[#252522]/10 rounded-xl p-6 space-y-5">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#252522]">
          Website Settings & Aligarh Local SEO
        </h2>
        <p className="text-xs text-[#252522]/70 mt-1">
          Configure verified contact numbers, WhatsApp enquiry number, workshop address, Google Business Profile link, and social channels.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Business Name</label>
          <input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Tagline</label>
          <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Business Phone (Click-to-Call)</label>
          <input placeholder="+91 9XXXXXXXXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm font-mono" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">WhatsApp Number (with 91 country code)</label>
          <input placeholder="919XXXXXXXXX" value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm font-mono" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Business Email</label>
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Business Hours</label>
          <input value={form.businessHours} onChange={(e) => setForm({ ...form, businessHours: e.target.value })} className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold mb-1">Workshop / Office Address (Aligarh)</label>
        <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
      </div>

      <div>
        <label className="block text-xs font-semibold mb-1">Service Areas (Local SEO)</label>
        <input value={form.serviceAreas} onChange={(e) => setForm({ ...form, serviceAreas: e.target.value })} className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Google Maps Link</label>
          <input value={form.googleMapsUrl} onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })} className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Google Business Profile URL</label>
          <input value={form.googleBusinessProfileUrl} onChange={(e) => setForm({ ...form, googleBusinessProfileUrl: e.target.value })} className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Instagram URL</label>
          <input value={form.instagramUrl} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Facebook URL</label>
          <input value={form.facebookUrl} onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })} className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs font-medium text-[#252522]">
        <input
          type="checkbox"
          checked={form.detailsVerified}
          onChange={(e) => setForm({ ...form, detailsVerified: e.target.checked })}
        />
        Publish verified LocalBusiness Schema.org structured data and public click-to-call link
      </label>

      <div className="flex items-center gap-4">
        <button type="submit" disabled={saving} className="px-5 py-2.5 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer">
          {saving ? 'Saving...' : 'Save Business Settings'}
        </button>
        {msg && <span className="text-xs text-[#76563B] font-medium">{msg}</span>}
      </div>
    </form>
  );
};

export const BackupExportPanel: React.FC<{
  data: {
    enquiries: Enquiry[];
    customers: Customer[];
    services: ServiceItem[];
    gallery: GalleryItem[];
    projects: ProjectItem[];
    pricing: PricingRate[];
    quotations: Quotation[];
    reviews: ReviewItem[];
    settings: SiteSettings;
  };
}> = ({ data }) => {
  const downloadJsonBackup = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), ...data }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `furniture-vibe-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadEnquiriesCsv = () => {
    const header = ['Enquiry Code', 'Name', 'Mobile', 'City', 'Category', 'Measurements', 'Status', 'Created At'];
    const rows = data.enquiries.map((e) =>
      [
        e.enquiryCode,
        e.name,
        e.mobile,
        e.city,
        e.category,
        e.measurements || '',
        e.status,
        e.createdAt,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `furniture-vibe-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white border border-[#252522]/10 rounded-xl p-6 space-y-5">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#252522]">
          Database Backup & Data Export
        </h2>
        <p className="text-xs text-[#252522]/70 mt-1">
          Export complete JSON snapshots of your Firestore workspace or download enquiry spreadsheets for offline archival.
        </p>
      </div>

      <div className="flex flex-wrap gap-4">
        <button
          type="button"
          onClick={downloadJsonBackup}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download Complete JSON Backup</span>
        </button>
        <button
          type="button"
          onClick={downloadEnquiriesCsv}
          className="inline-flex items-center gap-2 px-5 py-3 border border-[#252522]/20 text-[#252522] text-xs font-semibold rounded-lg hover:bg-[#F4F0E8] cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#76563B]" />
          <span>Export Enquiries CSV ({data.enquiries.length} rows)</span>
        </button>
      </div>
    </div>
  );
};
