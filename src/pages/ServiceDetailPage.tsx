import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { NotFoundPage } from './NotFoundPage';

export const ServiceDetailPage: React.FC<{ forcedSlug?: string }> = ({ forcedSlug }) => {
  const { slug: paramSlug } = useParams();
  const activeSlug = forcedSlug || paramSlug;
  const { lang, t, localizedPath } = useLanguage();
  const { services, projects } = useSiteData();

  const service = services.find((s) => s.slug === activeSlug);
  if (!service) {
    return <NotFoundPage />;
  }

  const title = lang === 'hi' ? service.titleHi : service.titleEn;
  const desc = lang === 'hi' ? service.descriptionHi : service.descriptionEn;
  const features = lang === 'hi' ? service.featuresHi : service.featuresEn;
  const designOptions = lang === 'hi' ? service.designOptionsHi : service.designOptionsEn;
  const materials = lang === 'hi' ? service.materialsHi : service.materialsEn;
  const rateText = lang === 'hi' ? service.startingRateTextHi || service.startingRateTextEn : service.startingRateTextEn;

  const relatedProjects = projects.filter(
    (p) => p.category.toLowerCase() === service.titleEn.toLowerCase() || p.slug.includes(service.slug.split('-')[0])
  );

  return (
    <>
      <SeoHead
        title={service.seoTitle || `${service.titleEn} in Aligarh | Furniture Vibe`}
        description={service.seoDescription || service.shortDescEn}
        serviceSchema={{
          name: `${service.titleEn} in Aligarh`,
          description: service.shortDescEn,
          serviceType: service.titleEn,
        }}
        breadcrumbs={[
          { name: t.nav.home, path: localizedPath('/') },
          { name: t.nav.services, path: localizedPath('/services') },
          { name: title, path: localizedPath(`/services/${service.slug}`) },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <Breadcrumbs
          items={[
            { label: t.nav.home, to: '/' },
            { label: t.nav.services, to: '/services' },
            { label: title },
          ]}
        />

        {/* Service Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <p className="text-xs font-semibold text-[#76563B]">
              {lang === 'hi' ? 'अलीगढ़ कस्टम फर्नीचर सेवा' : 'Custom Contracting Service · Aligarh'}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#252522] [text-wrap:balance]">
              {title}
            </h1>
            <p className="text-base text-[#252522]/80 leading-relaxed">{desc}</p>
            {rateText && (
              <div className="bg-white border border-[#252522]/10 rounded-lg p-4 text-sm text-[#252522]">
                <span className="font-semibold text-[#76563B]">
                  {lang === 'hi' ? 'मूल्य जानकारी: ' : 'Pricing Guide: '}
                </span>
                {rateText}
              </div>
            )}
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to={`${localizedPath('/quote')}?category=${encodeURIComponent(service.titleEn)}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#252522] text-[#F4F0E8] text-sm font-semibold rounded-lg hover:bg-[#76563B] transition-colors"
              >
                <span>{lang === 'hi' ? 'इस सेवा का कोटेशन पाएं' : `Enquire for ${service.titleEn}`}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={localizedPath('/pricing')}
                className="px-6 py-3.5 border border-[#252522]/20 text-[#252522] text-sm font-semibold rounded-lg hover:bg-white transition-colors"
              >
                {t.hero.secondaryCta}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] rounded-xl overflow-hidden border border-[#252522]/10 bg-white">
              <ResilientImage
                src={service.imageUrl}
                alt={`${service.titleEn} crafted by Furniture Vibe in Aligarh`}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Features, Design Options, Materials */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#252522]/10 rounded-xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#252522] mb-4">
              {lang === 'hi' ? 'मुख्य विशेषताएं' : 'Key Features'}
            </h2>
            <ul className="space-y-3 text-sm text-[#252522]/80">
              {features.map((f, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#76563B] shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-[#252522]/10 rounded-xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#252522] mb-4">
              {lang === 'hi' ? 'डिज़ाइन विकल्प' : 'Design Options'}
            </h2>
            <ul className="space-y-3 text-sm text-[#252522]/80">
              {designOptions.map((opt, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#76563B] mt-0.5">0{i + 1}.</span>
                  <span>{opt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-[#252522]/10 rounded-xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#252522] mb-4">
              {lang === 'hi' ? 'सामग्री विकल्प' : 'Materials & Finishes'}
            </h2>
            <ul className="space-y-3 text-sm text-[#252522]/80">
              {materials.map((mat, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[#C5A77D] font-bold">·</span>
                  <span>{mat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Related Projects */}
        {relatedProjects.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#252522]/10">
            <h2 className="font-display text-3xl font-semibold text-[#252522] mb-6">
              {lang === 'hi' ? 'संबंधित प्रोजेक्ट्स और कॉन्सेप्ट' : 'Related Projects & Concepts'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProjects.map((proj) => (
                <Link
                  key={proj.id}
                  to={localizedPath(`/projects/${proj.slug}`)}
                  className="bg-white border border-[#252522]/10 rounded-xl overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <ResilientImage
                      src={proj.coverImageUrl}
                      alt={lang === 'hi' ? proj.titleHi : proj.titleEn}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-[#76563B]">
                      {proj.isGenuineCompleted ? t.common.genuineBadge : t.common.conceptBadge}
                    </p>
                    <h3 className="font-display text-xl font-semibold text-[#252522] mt-1">
                      {lang === 'hi' ? proj.titleHi : proj.titleEn}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
};
