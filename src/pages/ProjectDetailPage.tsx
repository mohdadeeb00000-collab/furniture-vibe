import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { NotFoundPage } from './NotFoundPage';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { lang, t, localizedPath } = useLanguage();
  const { projects } = useSiteData();
  const [sliderPercent, setSliderPercent] = useState(50);

  const project = projects.find((p) => p.slug === slug);
  if (!project) return <NotFoundPage />;

  const title = lang === 'hi' ? project.titleHi : project.titleEn;
  const description = lang === 'hi' ? project.descriptionHi : project.descriptionEn;
  const hasBeforeAfter = Boolean(project.beforeImageUrl && project.afterImageUrl);

  return (
    <>
      <SeoHead
        title={project.seoTitle || `${project.titleEn} | Furniture Vibe`}
        description={project.seoDescription || project.summaryEn}
        breadcrumbs={[
          { name: t.nav.home, path: localizedPath('/') },
          { name: t.nav.projects, path: localizedPath('/projects') },
          { name: title, path: localizedPath(`/projects/${project.slug}`) },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <Breadcrumbs
          items={[
            { label: t.nav.home, to: '/' },
            { label: t.nav.projects, to: '/projects' },
            { label: title },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-8">
            <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#252522]/10 bg-white">
              <ResilientImage
                src={project.coverImageUrl}
                alt={title}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>

            {hasBeforeAfter && (
              <section aria-labelledby="before-after-heading" className="bg-white border border-[#252522]/10 rounded-xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 id="before-after-heading" className="font-display text-2xl font-semibold text-[#252522]">
                    {lang === 'hi' ? 'पहले और बाद का दृश्य (Before & After)' : 'Before & After Craftsmanship View'}
                  </h2>
                  <span className="text-xs font-mono text-[#76563B] tabular-nums">
                    {sliderPercent}%
                  </span>
                </div>

                <div className="relative aspect-[16/10] rounded-lg overflow-hidden border border-[#252522]/10 select-none">
                  <ResilientImage
                    src={project.afterImageUrl}
                    alt={`After: ${title}`}
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-y-0 left-0 overflow-hidden"
                    style={{ width: `${sliderPercent}%` }}
                  >
                    <ResilientImage
                      src={project.beforeImageUrl}
                      alt={`Before: ${title}`}
                      className="w-full h-full object-cover max-w-none"
                    />
                  </div>
                  <div
                    className="absolute inset-y-0 w-0.5 bg-white shadow"
                    style={{ left: `${sliderPercent}%` }}
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-4">
                  <label htmlFor="ba-slider" className="sr-only">
                    Compare Before and After
                  </label>
                  <input
                    id="ba-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={sliderPercent}
                    onChange={(e) => setSliderPercent(Number(e.target.value))}
                    className="w-full accent-[#76563B] cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-[#252522]/70 mt-1">
                    <span>{lang === 'hi' ? 'निर्माण / वर्कशॉप चरण' : 'Before / Workshop Stage'}</span>
                    <span>{lang === 'hi' ? 'तैयार डिज़ाइन' : 'After / Completed Finish'}</span>
                  </div>
                </div>
              </section>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-[#252522]/10 rounded-xl p-6 sm:p-8 space-y-5">
            <p className="text-xs font-semibold text-[#76563B]">
              {project.category} ·{' '}
              {project.isGenuineCompleted ? t.common.genuineBadge : t.common.conceptBadge}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#252522] [text-wrap:balance]">
              {title}
            </h1>
            <p className="text-sm text-[#252522]/80 leading-relaxed">{description}</p>

            <dl className="divide-y divide-[#252522]/10 border-y border-[#252522]/10 text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#252522]/65">{lang === 'hi' ? 'स्थान' : 'Location'}</dt>
                <dd className="font-medium text-[#252522] text-right">{project.location}</dd>
              </div>
              {project.materialsUsed && (
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#252522]/65">{lang === 'hi' ? 'सामग्री' : 'Materials'}</dt>
                  <dd className="font-medium text-[#252522] text-right">{project.materialsUsed}</dd>
                </div>
              )}
              {project.dimensions && (
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#252522]/65">{lang === 'hi' ? 'माप' : 'Dimensions'}</dt>
                  <dd className="font-medium text-[#252522] text-right">{project.dimensions}</dd>
                </div>
              )}
              {project.durationText && (
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#252522]/65">{lang === 'hi' ? 'अवधि' : 'Timeline'}</dt>
                  <dd className="font-medium text-[#252522] text-right">{project.durationText}</dd>
                </div>
              )}
            </dl>

            <Link
              to={`${localizedPath('/quote')}?category=${encodeURIComponent(project.category)}`}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#252522] text-[#F4F0E8] text-sm font-semibold rounded-lg hover:bg-[#76563B] transition-colors"
            >
              <span>{lang === 'hi' ? 'इस जैसा कोटेशन पाएं' : 'Request Similar Quotation'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};
