import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';

export const FaqPage: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const items =
    lang === 'hi'
      ? [
          {
            q: 'Furniture Vibe अलीगढ़ के किन क्षेत्रों में सेवाएं देता है?',
            a: 'हम सिविल लाइंस, रामघाट रोड, क्वार्सी, सासनी गेट, खैर रोड, मथुरा रोड, जीटी रोड और आसपास के अलीगढ़ क्षेत्रों में सेवा देते हैं।',
          },
          {
            q: 'मॉड्यूलर किचन के लिए कौन सा प्लाईवुड सबसे अच्छा होता है?',
            a: 'नमी वाले क्षेत्रों के लिए हम IS:710 BWP (Boiling Water Proof) मरीन प्लाईवुड और हाई-मॉइस्चर HDHMR बोर्ड की सलाह देते हैं।',
          },
          {
            q: 'अंतिम कोटेशन कैलकुलेटर के अनुमान से अलग क्यों हो सकता है?',
            a: 'कैलकुलेटर प्रारंभिक उदाहरण दरों पर आधारित अनुमान देता है। अंतिम कोटेशन सटीक माप, प्लाईवुड ग्रेड, लैमिनेट/विनियर चयन, हार्डवेयर ब्रांड और इंस्टॉलेशन आवश्यकताओं पर निर्भर करता है।',
          },
          {
            q: 'एक मॉड्यूलर किचन या वॉर्डरोब बनने में कितना समय लगता है?',
            a: 'साइट माप और डिज़ाइन स्वीकृति के बाद सामान्यतः 12 से 24 कार्यदिवसों में निर्माण और फिटिंग पूरी हो जाती है।',
          },
          {
            q: 'क्या आप PDF कोटेशन प्रदान करते हैं?',
            a: 'हां, सामग्री, माप, मात्रा, दर और शर्तों के साथ आधिकारिक PDF कोटेशन तैयार किया जाता है।',
          },
        ]
      : [
          {
            q: 'Which areas of Aligarh do you serve?',
            a: 'We serve Civil Lines, Ramghat Road, Quarsi, Sasni Gate, Khair Road, Mathura Road, GT Road, and surrounding residential and commercial localities in Aligarh, Uttar Pradesh.',
          },
          {
            q: 'Which plywood grade is recommended for modular kitchens?',
            a: 'For sink bases and wet zones we recommend IS:710 BWP (Boiling Water Proof) marine-grade plywood, paired with HDHMR or BWR grade for shutters and dry cabinets.',
          },
          {
            q: 'Why can the final quotation differ from the online cost calculator?',
            a: 'Our online calculator uses configurable starting base examples. Final quotations depend on exact site measurements, material grades, laminate/veneer/PU finishes, hardware brand, and installation scope.',
          },
          {
            q: 'How long does custom furniture fabrication take?',
            a: 'Depending on project size, most single wardrobes take 10–16 days and full modular kitchens take 18–24 days after measurement sign-off.',
          },
          {
            q: 'Do you provide written itemized PDF quotations?',
            a: 'Yes. Every formal quotation includes item descriptions, measurements, material specs, rate per unit, additional charges, validity period, and clear terms in downloadable PDF format.',
          },
        ];

  return (
    <>
      <SeoHead
        title={lang === 'hi' ? 'अक्सर पूछे जाने वाले प्रश्न | Furniture Vibe' : 'Frequently Asked Questions | Furniture Vibe Aligarh'}
        description={
          lang === 'hi'
            ? 'अलीगढ़ में मॉड्यूलर किचन, वॉर्डरोब सामग्री, समयसीमा और कोटेशन से जुड़े सामान्य सवाल।'
            : 'Answers to common questions about Furniture Vibe contracting, plywood grades, Aligarh site visits, pricing estimates, and timelines.'
        }
        breadcrumbs={[
          { name: t.nav.home, path: localizedPath('/') },
          { name: t.nav.faq, path: localizedPath('/faq') },
        ]}
        faqs={items.map((i) => ({ question: i.q, answer: i.a }))}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: t.nav.home, to: '/' }, { label: t.nav.faq }]} />

        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#252522] mb-8">
          {t.home.faqTitle}
        </h1>

        <div className="bg-white border border-[#252522]/10 rounded-xl divide-y divide-[#252522]/10">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-[#F4F0E8]/35 transition-colors"
                >
                  <span className="text-base font-semibold text-[#252522]">{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#76563B] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-[#252522]/80 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <Link
            to={localizedPath('/quote')}
            className="inline-flex px-6 py-3 bg-[#252522] text-[#F4F0E8] text-sm font-semibold rounded-lg hover:bg-[#76563B] transition-colors"
          >
            {t.nav.getQuote}
          </Link>
        </div>
      </div>
    </>
  );
};
