import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';

export interface SeoProps {
  title: string;
  description: string;
  noindex?: boolean;
  serviceSchema?: {
    name: string;
    description: string;
    serviceType: string;
  };
  breadcrumbs?: Array<{ name: string; path: string }>;
  faqs?: Array<{ question: string; answer: string }>;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export const SeoHead: React.FC<SeoProps> = ({
  title,
  description,
  noindex = false,
  serviceSchema,
  breadcrumbs,
  faqs,
}) => {
  const location = useLocation();
  const { lang } = useLanguage();
  const { settings } = useSiteData();

  useEffect(() => {
    const baseUrl = (settings.canonicalBaseUrl || window.location.origin).replace(/\/+$/, '');
    const path = location.pathname || '/';
    const enPath = path === '/hi' ? '/' : path.startsWith('/hi/') ? path.slice(3) || '/' : path;
    const hiPath = enPath === '/' ? '/hi' : `/hi${enPath}`;
    const canonicalUrl = `${baseUrl}${path === '/' ? '/' : path}`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');

    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', settings.businessName || 'Furniture Vibe');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:locale', lang === 'hi' ? 'hi_IN' : 'en_IN');

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    if (settings.gscMetaVerification) {
      upsertMeta('name', 'google-site-verification', settings.gscMetaVerification);
    }

    upsertLink('canonical', canonicalUrl);
    if (!noindex && !path.startsWith('/admin')) {
      upsertLink('alternate', `${baseUrl}${enPath}`, 'en-IN');
      upsertLink('alternate', `${baseUrl}${hiPath}`, 'hi-IN');
      upsertLink('alternate', `${baseUrl}${enPath}`, 'x-default');
    }

    // Build JSON-LD structured data without inventing unverified business info
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Organization',
        '@id': `${baseUrl}/#organization`,
        name: settings.businessName || 'Furniture Vibe',
        url: baseUrl,
        description: 'Design • Craft • Quality. Furniture contractor and custom woodwork solutions in Aligarh, Uttar Pradesh.',
        ...(settings.detailsVerified && settings.phone && !settings.phone.includes('Not configured')
          ? { telephone: settings.phone }
          : {}),
        ...(settings.detailsVerified && settings.email && !settings.email.includes('Configure')
          ? { email: settings.email }
          : {}),
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: settings.businessName || 'Furniture Vibe',
        inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
      },
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: title,
        description,
        isPartOf: { '@id': `${baseUrl}/#website` },
        inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
      },
    ];

    // Only emit LocalBusiness schema when actual verified details are configured
    if (
      settings.detailsVerified &&
      settings.address &&
      !settings.address.includes('configurable') &&
      settings.phone &&
      !settings.phone.includes('Not configured')
    ) {
      graph.push({
        '@type': 'LocalBusiness',
        '@id': `${baseUrl}/#localbusiness`,
        name: settings.businessName || 'Furniture Vibe',
        url: baseUrl,
        telephone: settings.phone,
        address: {
          '@type': 'PostalAddress',
          streetAddress: settings.address,
          addressLocality: 'Aligarh',
          addressRegion: 'Uttar Pradesh',
          addressCountry: 'IN',
        },
        areaServed: 'Aligarh, Uttar Pradesh',
        priceRange: '₹₹',
      });
    }

    if (serviceSchema) {
      graph.push({
        '@type': 'Service',
        name: serviceSchema.name,
        description: serviceSchema.description,
        serviceType: serviceSchema.serviceType,
        provider: { '@id': `${baseUrl}/#organization` },
        areaServed: {
          '@type': 'City',
          name: 'Aligarh',
        },
      });
    }

    if (breadcrumbs && breadcrumbs.length > 0) {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: `${baseUrl}${b.path}`,
        })),
      });
    }

    if (faqs && faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      });
    }

    let ldScript = document.head.querySelector('script[data-fv-jsonld="true"]') as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.type = 'application/ld+json';
      ldScript.setAttribute('data-fv-jsonld', 'true');
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [title, description, noindex, location.pathname, lang, settings, serviceSchema, breadcrumbs, faqs]);

  return null;
};
