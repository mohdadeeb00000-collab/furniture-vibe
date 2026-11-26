import React from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CostCalculator } from '../components/CostCalculator';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { formatInr } from '../lib/pdfQuotation';

export const PricingPage: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();
  const { pricing } = useSiteData();

  return (
    <>
      <SeoHead
        title={
          lang === 'hi'
            ? 'फर्नीचर दरें और कॉस्ट कैलकुलेटर | Furniture Vibe अलीगढ़'
            : 'Furniture Pricing & Cost Calculator (INR) | Furniture Vibe Aligarh'
        }
        description={
          lang === 'hi'
            ? 'मॉड्यूलर किचन, अलमारी और ड्रॉअर की प्रारंभिक दरें (₹) और इंटरैक्टिव फर्नीचर कॉस्ट कैलकुलेटर।'
            : 'Calculate estimated furniture costs in INR for modular kitchens, wardrobes, almirahs, drawers, and custom woodwork in Aligarh.'
        }
        breadcrumbs={[
          { name: t.nav.home, path: localizedPath('/') },
          { name: t.nav.pricing, path: localizedPath('/pricing') },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <div>
          <Breadcrumbs items={[{ label: t.nav.home, to: '/' }, { label: t.nav.pricing }]} />
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#252522]">
            {lang === 'hi' ? 'फर्नीचर दर सूची और कॉस्ट कैलकुलेटर' : 'Transparent Base Rates & Cost Calculator'}
          </h1>
          <p className="text-base text-[#252522]/75 mt-3 max-w-2xl leading-relaxed">
            {lang === 'hi'
              ? 'नीचे दी गई दरें एडमिन द्वारा अपडेट की जाने वाली प्रारंभिक उदाहरण दरें हैं। सटीक कोटेशन साइट माप और सामग्री के चयन के बाद तय होता है।'
              : 'All rates below are live configurable starting examples in Indian Rupees (INR). Final project quotations depend on exact site measurements, material grade, finish, and installation scope.'}
          </p>
        </div>

        {/* Interactive Calculator */}
        <CostCalculator />

        {/* Editable Base Rate Table */}
        <section aria-labelledby="rate-table-heading" className="bg-white border border-[#252522]/10 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-[#252522]/10">
            <h2 id="rate-table-heading" className="font-display text-2xl font-semibold text-[#252522]">
              {lang === 'hi' ? 'प्रारंभिक उदाहरण दर तालिका' : 'Configurable Starting Rate Schedule'}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F4F0E8]/70 text-xs font-semibold text-[#252522] border-b border-[#252522]/10">
                  <th className="py-3.5 px-5">{lang === 'hi' ? 'श्रेणी' : 'Category'}</th>
                  <th className="py-3.5 px-5">{lang === 'hi' ? 'इकाई' : 'Unit'}</th>
                  <th className="py-3.5 px-5 text-right">{lang === 'hi' ? 'प्रारंभिक दर (INR)' : 'Example Rate (INR)'}</th>
                  <th className="py-3.5 px-5">{lang === 'hi' ? 'टिप्पणी' : 'Notes'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#252522]/10 text-sm">
                {pricing.map((rate) => (
                  <tr key={rate.id} className="hover:bg-[#F4F0E8]/35">
                    <td className="py-4 px-5 font-semibold text-[#252522]">
                      {lang === 'hi' ? rate.nameHi : rate.nameEn}
                    </td>
                    <td className="py-4 px-5 text-[#252522]/75">
                      {lang === 'hi' ? rate.unitHi : rate.unitEn}
                    </td>
                    <td className="py-4 px-5 text-right font-mono tabular-nums font-semibold text-[#76563B]">
                      {formatInr(rate.rateInr)}
                    </td>
                    <td className="py-4 px-5 text-xs text-[#252522]/75 max-w-md">
                      {lang === 'hi' ? rate.notesHi || rate.notesEn : rate.notesEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
};
