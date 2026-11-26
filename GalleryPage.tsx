import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import type { GalleryItem } from '../types/furniture';

export const GalleryPage: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();
  const { gallery } = useSiteData();

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    gallery.forEach((g) => {
      if (g.category) set.add(g.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [gallery]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'ALL') return gallery;
    return gallery.filter((g) => g.category === selectedCategory);
  }, [gallery, selectedCategory]);

  return (
    <>
      <SeoHead
        title={lang === 'hi' ? 'फर्नीचर डिज़ाइन गैलरी | Furniture Vibe' : 'Furniture Design Gallery | Furniture Vibe Aligarh'}
        description={
          lang === 'hi'
            ? 'मॉड्यूलर किचन, वॉर्डरोब, टीवी यूनिट और कस्टम फर्नीचर की श्रेणीवार गैलरी देखें।'
            : 'Browse categorized furniture showcase imagery including modular kitchens, wardrobes, executive office desks, and custom woodwork.'
        }
        breadcrumbs={[
          { name: t.nav.home, path: localizedPath('/') },
          { name: t.nav.gallery, path: localizedPath('/gallery') },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: t.nav.home, to: '/' }, { label: t.nav.gallery }]} />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#252522]">
              {t.nav.gallery}
            </h1>
            <p className="text-sm text-[#252522]/75 mt-2">
              {lang === 'hi'
                ? 'श्रेणी के अनुसार हमारे फर्नीचर और मटीरियल शोकेस देखें।'
                : 'Filter interior woodwork and material finishes by category.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-white border border-[#252522]/10 p-1 rounded-lg">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#252522] text-[#F4F0E8]'
                    : 'text-[#252522]/75 hover:text-[#252522]'
                }`}
              >
                {cat === 'ALL' ? t.common.all : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              className="group text-left bg-white border border-[#252522]/10 rounded-xl overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#252522]/5">
                <ResilientImage
                  src={item.imageUrl}
                  alt={lang === 'hi' ? item.altTextHi || item.altTextEn : item.altTextEn}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <p className="text-xs text-[#76563B]">{item.category}</p>
                <h2 className="font-display text-xl font-semibold text-[#252522] mt-1">
                  {lang === 'hi' ? item.titleHi : item.titleEn}
                </h2>
              </div>
            </button>
          ))}
        </div>
      </div>

      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'hi' ? lightboxItem.titleHi : lightboxItem.titleEn}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="bg-white rounded-xl max-w-3xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#252522]/10">
              <div>
                <p className="text-xs text-[#76563B]">{lightboxItem.category}</p>
                <h3 className="font-display text-xl font-semibold text-[#252522]">
                  {lang === 'hi' ? lightboxItem.titleHi : lightboxItem.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close lightbox"
                className="p-2 rounded-lg hover:bg-[#F4F0E8] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-[16/10] bg-[#252522]">
              <ResilientImage
                src={lightboxItem.imageUrl}
                alt={lang === 'hi' ? lightboxItem.altTextHi || lightboxItem.altTextEn : lightboxItem.altTextEn}
                className="w-full h-full object-contain"
              />
            </div>
            {(lightboxItem.captionEn || lightboxItem.captionHi) && (
              <p className="px-5 py-3.5 text-sm text-[#252522]/80">
                {lang === 'hi' ? lightboxItem.captionHi || lightboxItem.captionEn : lightboxItem.captionEn}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
};
