import React from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { GENERATED_IMAGES } from '../data/defaultCatalog';

export const AboutPage: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();

  return (
    <>
      <SeoHead
        title={lang === 'hi' ? 'हमारे बारे में | Furniture Vibe अलीगढ़' : 'About Furniture Vibe | Aligarh Furniture Contractor'}
        description={
          lang === 'hi'
            ? 'Furniture Vibe अलीगढ़ में कस्टम फर्नीचर, मॉड्यूलर किचन और वॉर्डरोब कॉन्ट्रैक्टिंग की विश्वसनीय सेवा है।'
            : 'Learn about Furniture Vibe, a dedicated furniture contractor serving Aligarh, Uttar Pradesh with custom modular kitchens, wardrobes, and woodwork.'
        }
        breadcrumbs={[
          { name: t.nav.home, path: localizedPath('/') },
          { name: t.nav.about, path: localizedPath('/about') },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: t.nav.home, to: '/' }, { label: t.nav.about }]} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold text-[#76563B]">{t.tagline}</p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#252522] [text-wrap:balance]">
              {lang === 'hi'
                ? 'अलीगढ़ के घरों और व्यवसायों के लिए ईमानदार कारीगरी'
                : 'Honest Carpentry & Custom Woodwork in Aligarh'}
            </h1>
            <p className="text-base text-[#252522]/80 leading-relaxed">
              {lang === 'hi'
                ? 'Furniture Vibe की स्थापना एक सरल सिद्धांत पर हुई है: हर ग्राहक को पहले दिन से प्लाईवुड की सटीक गुणवत्ता, हार्डवेयर का स्पष्ट विवरण और पारदर्शी दरें पता होनी चाहिए। हम रेडीमेड साइज में समझौता करने के बजाय आपकी साइट के अनुसार कस्टम निर्माण करते हैं।'
                : 'Furniture Vibe was built on a clear contracting standard: homeowners and commercial clients in Aligarh deserve full clarity on plywood grades, hardware specifications, and per-foot costs before a single sheet is cut.'}
            </p>
            <p className="text-base text-[#252522]/80 leading-relaxed">
              {lang === 'hi'
                ? 'सिविल लाइंस, रामघाट रोड, क्वार्सी, सासनी गेट, खैर रोड और मथुरा रोड सहित पूरे अलीगढ़ क्षेत्र में हम मॉड्यूलर किचन, वॉर्डरोब, ऑफिस डेस्क और टर्नकी होम वुडवर्क करते हैं।'
                : 'Serving Civil Lines, Ramghat Road, Quarsi, Sasni Gate, Khair Road, and across Aligarh, we take end-to-end responsibility from site measurement and PDF quotation to final hinge alignment.'}
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                to={localizedPath('/quote')}
                className="px-6 py-3 bg-[#252522] text-[#F4F0E8] text-sm font-semibold rounded-lg hover:bg-[#76563B] transition-colors"
              >
                {t.nav.getQuote}
              </Link>
              <Link
                to={localizedPath('/services')}
                className="px-6 py-3 border border-[#252522]/20 text-[#252522] text-sm font-semibold rounded-lg hover:bg-white transition-colors"
              >
                {t.nav.services}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#252522]/10 bg-white">
              <ResilientImage
                src={GENERATED_IMAGES.craftsmanship}
                alt="Furniture Vibe woodworking tools, teak samples, and joinery craft"
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#252522]/10 pt-12">
          <div className="bg-white border border-[#252522]/10 rounded-xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#252522]">
              {lang === 'hi' ? 'डिज़ाइन (Design)' : 'Design'}
            </h2>
            <p className="text-sm text-[#252522]/75 mt-2 leading-relaxed">
              {lang === 'hi'
                ? 'व्यावहारिक स्टोरेज लेआउट, एर्गोनॉमिक किचन ज़ोन और आधुनिक आर्किटेक्चरल अनुपात।'
                : 'Ergonomic kitchen work triangles, full-height loft symmetry, and uncluttered storage planning.'}
            </p>
          </div>
          <div className="bg-white border border-[#252522]/10 rounded-xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#252522]">
              {lang === 'hi' ? 'कारीगरी (Craft)' : 'Craft'}
            </h2>
            <p className="text-sm text-[#252522]/75 mt-2 leading-relaxed">
              {lang === 'hi'
                ? 'सीधी शटर लाइन, मजबूत जॉइनरी, 2mm PVC एज-बैंडिंग और शांत सॉफ्ट-क्लोज फिटिंग।'
                : 'Square cabinet carcasses, clean 2mm edge sealing against moisture, and calibrated soft-close alignment.'}
            </p>
          </div>
          <div className="bg-white border border-[#252522]/10 rounded-xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#252522]">
              {lang === 'hi' ? 'गुणवत्ता (Quality)' : 'Quality'}
            </h2>
            <p className="text-sm text-[#252522]/75 mt-2 leading-relaxed">
              {lang === 'hi'
                ? 'IS:710 BWP मरीन प्लाई, HDHMR बोर्ड और विश्वसनीय हार्डवेयर के साथ दीर्घकालिक मजबूती।'
                : 'Authentic IS:710 BWP marine ply for wet zones, seasoned hardwood framing, and dependable hardware.'}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};
