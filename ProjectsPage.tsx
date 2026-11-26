import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';

export const ProjectsPage: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();
  const { projects } = useSiteData();

  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [authenticityFilter, setAuthenticityFilter] = useState<'all' | 'genuine' | 'concept'>('all');

  const categories = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const catOk = categoryFilter === 'ALL' || p.category === categoryFilter;
      const authOk =
        authenticityFilter === 'all' ||
        (authenticityFilter === 'genuine' && p.isGenuineCompleted) ||
        (authenticityFilter === 'concept' && !p.isGenuineCompleted);
      return catOk && authOk;
    });
  }, [projects, categoryFilter, authenticityFilter]);

  return (
    <>
      <SeoHead
        title={
          lang === 'hi'
            ? 'फर्नीचर प्रोजेक्ट्स और पोर्टफोलियो | Furniture Vibe अलीगढ़'
            : 'Furniture Projects & Studio Concepts | Furniture Vibe Aligarh'
        }
        description={
          lang === 'hi'
            ? 'अलीगढ़ में हमारे मॉड्यूलर किचन, वॉर्डरोब और कस्टम फर्नीचर प्रोजेक्ट्स और पहले-और-बाद के रूपांतरण देखें।'
            : 'Explore verified completed furniture contracting projects and studio design concepts across Aligarh, with before-and-after documentation.'
        }
        breadcrumbs={[
          { name: t.nav.home, path: localizedPath('/') },
          { name: t.nav.projects, path: localizedPath('/projects') },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: t.nav.home, to: '/' }, { label: t.nav.projects }]} />

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#252522]">
              {t.home.projectsTitle}
            </h1>
            <p className="text-sm text-[#252522]/75 mt-2 max-w-2xl">
              {lang === 'hi'
                ? 'हम हमेशा वास्तविक ग्राहक प्रोजेक्ट्स और स्टूडियो डिज़ाइन कॉन्सेप्ट को स्पष्ट रूप से अलग दिखाते हैं।'
                : 'We clearly distinguish verified completed customer projects from studio design concepts—never presenting sample designs as finished client sites.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-1 bg-white border border-[#252522]/10 p-1 rounded-lg">
              {(['all', 'genuine', 'concept'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAuthenticityFilter(mode)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    authenticityFilter === mode
                      ? 'bg-[#252522] text-[#F4F0E8]'
                      : 'text-[#252522]/75 hover:text-[#252522]'
                  }`}
                >
                  {mode === 'all'
                    ? t.common.all
                    : mode === 'genuine'
                    ? t.common.genuineBadge
                    : t.common.conceptBadge}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#76563B] text-white border-[#76563B]'
                  : 'bg-white text-[#252522]/80 border-[#252522]/15 hover:border-[#252522]/35'
              }`}
            >
              {cat === 'ALL' ? t.common.all : cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-[#252522]/10 rounded-xl p-10 text-center">
            <p className="text-sm text-[#252522]/75">
              {lang === 'hi'
                ? 'इस श्रेणी में अभी कोई प्रोजेक्ट प्रकाशित नहीं है।'
                : 'No projects have been published under this filter yet.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project) => (
              <Link
                key={project.id}
                to={localizedPath(`/projects/${project.slug}`)}
                className="group bg-white border border-[#252522]/10 rounded-xl overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#252522]/5">
                  <ResilientImage
                    src={project.coverImageUrl}
                    alt={lang === 'hi' ? project.titleHi : project.titleEn}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#76563B] font-medium">
                      {project.category} ·{' '}
                      {project.isGenuineCompleted ? t.common.genuineBadge : t.common.conceptBadge}
                    </p>
                    <h2 className="font-display text-2xl font-semibold text-[#252522] mt-1.5">
                      {lang === 'hi' ? project.titleHi : project.titleEn}
                    </h2>
                    <p className="text-sm text-[#252522]/75 mt-2 leading-relaxed line-clamp-2">
                      {lang === 'hi' ? project.summaryHi : project.summaryEn}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#252522]/10 flex items-center justify-between text-xs text-[#252522]/70">
                    <span>{project.location}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#76563B]">
                      {t.common.viewDetails}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
