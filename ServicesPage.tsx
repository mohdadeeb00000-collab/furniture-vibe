import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';

export const ServicesPage: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();
  const { services } = useSiteData();

  return (
    <>
      <SeoHead
        title={
          lang === 'hi'
            ? 'हमारी फर्नीचर सेवाएं | Furniture Vibe अलीगढ़'
            : 'Furniture Contracting Services in Aligarh | Furniture Vibe'
        }
        description={
          lang === 'hi'
            ? 'मॉड्यूलर किचन, वॉर्डरोब, ऑफिस फर्नीचर, बेडरूम, टीवी यूनिट, कस्टम फर्नीचर और ड्रॉअर कैबिनेट सेवाएं।'
            : 'Explore Furniture Vibe services in Aligarh: Modular Kitchens, Wardrobes & Almirahs, Office Furniture, Bedroom Suites, TV Units, Custom Woodwork, and Drawers.'
        }
        breadcrumbs={[
          { name: t.nav.home, path: localizedPath('/') },
          { name: t.nav.services, path: localizedPath('/services') },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: t.nav.home, to: '/' }, { label: t.nav.services }]} />

        <div className="max-w-3xl mb-12">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#252522] [text-wrap:balance]">
            {t.home.servicesTitle}
          </h1>
          <p className="text-base text-[#252522]/75 mt-3 leading-relaxed">
            {t.home.servicesSub}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {services.map((svc) => (
            <article
              key={svc.id}
              className="bg-white border border-[#252522]/10 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#252522]/5">
                <ResilientImage
                  src={svc.imageUrl}
                  alt={lang === 'hi' ? svc.titleHi : svc.titleEn}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#252522]">
                    {lang === 'hi' ? svc.titleHi : svc.titleEn}
                  </h2>
                  <p className="text-sm text-[#252522]/75 mt-2 leading-relaxed">
                    {lang === 'hi' ? svc.shortDescHi : svc.shortDescEn}
                  </p>
                  {(svc.startingRateTextEn || svc.startingRateTextHi) && (
                    <p className="text-xs font-medium text-[#76563B] mt-3">
                      {lang === 'hi' ? svc.startingRateTextHi || svc.startingRateTextEn : svc.startingRateTextEn}
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-[#252522]/10 flex items-center justify-between gap-3">
                  <Link
                    to={localizedPath(`/services/${svc.slug}`)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#252522] hover:text-[#76563B]"
                  >
                    <span>{t.common.learnMore}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`${localizedPath('/quote')}?category=${encodeURIComponent(svc.titleEn)}`}
                    className="text-xs font-semibold text-[#76563B] hover:underline"
                  >
                    {t.nav.getQuote}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
};
