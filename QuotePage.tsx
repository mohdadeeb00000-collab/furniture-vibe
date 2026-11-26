import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { QuotationForm } from '../components/QuotationForm';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';

export const QuotePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { lang, t, localizedPath } = useLanguage();

  const category = searchParams.get('category') || '';
  const measurements = searchParams.get('measurements') || '';

  return (
    <>
      <SeoHead
        title={
          lang === 'hi'
            ? 'मुफ्त फर्नीचर कोटेशन पाएं | Furniture Vibe अलीगढ़'
            : 'Get Free Furniture Quotation | Furniture Vibe Aligarh'
        }
        description={
          lang === 'hi'
            ? 'अलीगढ़ में मॉड्यूलर किचन, अलमारी या कस्टम फर्नीचर के लिए मुफ्त कोटेशन अनुरोध भेजें।'
            : 'Submit your furniture measurements, preferred plywood grade, and optional design reference image for a free itemized quotation in Aligarh.'
        }
        breadcrumbs={[
          { name: t.nav.home, path: localizedPath('/') },
          { name: t.nav.getQuote, path: localizedPath('/quote') },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: t.nav.home, to: '/' }, { label: t.nav.getQuote }]} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-6">
            <h1 className="font-display text-4xl font-semibold text-[#252522] [text-wrap:balance]">
              {t.quoteForm.title}
            </h1>
            <p className="text-sm text-[#252522]/75 leading-relaxed">{t.quoteForm.subtitle}</p>

            <div className="bg-white border border-[#252522]/10 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#252522]">
                {lang === 'hi' ? 'कोटेशन में क्या शामिल होगा' : 'What Your Quote Includes'}
              </h2>
              <ul className="space-y-2.5 text-sm text-[#252522]/80">
                <li>· {lang === 'hi' ? 'प्लाईवुड और लैमिनेट ग्रेड विकल्प' : 'Clear BWP / BWR / HDHMR grade options'}</li>
                <li>· {lang === 'hi' ? 'प्रति रनिंग फीट / वर्ग फीट दर विवरण' : 'Rate-per-foot or per-piece itemized cost'}</li>
                <li>· {lang === 'hi' ? 'अनुमानित निर्माण समयसीमा' : 'Estimated production & fitting timeline'}</li>
                <li>· {lang === 'hi' ? 'डाउनलोड करने योग्य PDF कॉपी' : 'Downloadable official PDF quotation'}</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-8">
            <QuotationForm
              defaultCategory={category}
              defaultMeasurements={measurements}
              sourcePage="/quote"
            />
          </div>
        </div>
      </div>
    </>
  );
};
