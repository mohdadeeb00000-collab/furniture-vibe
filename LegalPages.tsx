import React from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';

export const PrivacyPolicyPage: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();

  return (
    <>
      <SeoHead
        title={lang === 'hi' ? 'गोपनीयता नीति | Furniture Vibe' : 'Privacy Policy | Furniture Vibe'}
        description="Privacy policy for Furniture Vibe detailing customer enquiry data handling, analytics privacy, and protection of contact records."
        breadcrumbs={[
          { name: t.nav.home, path: localizedPath('/') },
          { name: lang === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy', path: localizedPath('/privacy-policy') },
        ]}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <Breadcrumbs
          items={[
            { label: t.nav.home, to: '/' },
            { label: lang === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy' },
          ]}
        />
        <h1 className="font-display text-4xl font-semibold text-[#252522] mb-6">
          {lang === 'hi' ? 'गोपनीयता नीति (Privacy Policy)' : 'Privacy Policy'}
        </h1>
        <div className="bg-white border border-[#252522]/10 rounded-xl p-6 sm:p-8 space-y-5 text-sm text-[#252522]/80 leading-relaxed">
          <p>
            {lang === 'hi'
              ? 'Furniture Vibe आपकी व्यक्तिगत जानकारी की सुरक्षा का पूरा ध्यान रखता है। जब आप मुफ्त कोटेशन या संपर्क फॉर्म भरते हैं, तो आपका नाम, मोबाइल नंबर, शहर, पता और डिज़ाइन विवरण केवल आपकी परियोजना के कोटेशन और संपर्क के लिए उपयोग किया जाता है।'
              : 'Furniture Vibe respects your privacy. Information submitted through our quotation and contact forms—such as your name, mobile number, email, locality, measurements, and reference images—is collected strictly to prepare furniture estimates and coordinate site visits.'}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#252522]">
            {lang === 'hi' ? 'डेटा सुरक्षा और पहुंच' : 'Data Protection & Access'}
          </h2>
          <p>
            {lang === 'hi'
              ? 'ग्राहक रिकॉर्ड और कोटेशन डेटा सार्वजनिक नहीं किए जाते हैं और केवल अधिकृत एडमिनिस्ट्रेटर द्वारा सुरक्षित प्रमाणीकरण के माध्यम से देखे जा सकते हैं। हम आपकी संपर्क जानकारी तीसरे पक्ष को नहीं बेचते।'
              : 'Customer contact records, addresses, and quotations are restricted from public access and protected by database security rules. We never sell or rent customer contact data to third-party marketers.'}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#252522]">
            {lang === 'hi' ? 'वेबसाइट एनालिटिक्स' : 'Privacy-Conscious Analytics'}
          </h2>
          <p>
            {lang === 'hi'
              ? 'हम केवल पृष्ठ विज़िट, डिवाइस श्रेणी और भाषा चयन जैसे सामान्य तकनीकी आँकड़े एकत्र करते हैं ताकि वेबसाइट की गति और उपयोगिता सुधारी जा सके।'
              : 'We record anonymous page view, device category, and enquiry conversion counts without profiling personal demographics or tracking individuals across unrelated websites.'}
          </p>
        </div>
      </div>
    </>
  );
};

export const TermsConditionsPage: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();

  return (
    <>
      <SeoHead
        title={lang === 'hi' ? 'नियम एवं शर्तें | Furniture Vibe' : 'Terms & Conditions | Furniture Vibe'}
        description="Terms and conditions for Furniture Vibe furniture contracting estimates, site measurements, materials, and project timelines."
        breadcrumbs={[
          { name: t.nav.home, path: localizedPath('/') },
          {
            name: lang === 'hi' ? 'नियम एवं शर्तें' : 'Terms & Conditions',
            path: localizedPath('/terms-and-conditions'),
          },
        ]}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <Breadcrumbs
          items={[
            { label: t.nav.home, to: '/' },
            { label: lang === 'hi' ? 'नियम एवं शर्तें' : 'Terms & Conditions' },
          ]}
        />
        <h1 className="font-display text-4xl font-semibold text-[#252522] mb-6">
          {lang === 'hi' ? 'नियम एवं शर्तें (Terms & Conditions)' : 'Terms & Conditions'}
        </h1>
        <div className="bg-white border border-[#252522]/10 rounded-xl p-6 sm:p-8 space-y-5 text-sm text-[#252522]/80 leading-relaxed">
          <p>
            {lang === 'hi'
              ? 'वेबसाइट पर दिखाए गए कॉस्ट कैलकुलेटर और प्रारंभिक दरें केवल अनुमानित उदाहरण हैं। अंतिम कीमत साइट की सटीक माप, प्लाईवुड/लकड़ी ग्रेड, लैमिनेट या विनियर फिनिश, हार्डवेयर और इंस्टॉलेशन आवश्यकताओं के अनुसार आधिकारिक कोटेशन में तय की जाती है।'
              : 'Rates and estimates displayed in the online cost calculator are indicative starting figures. Final project pricing is governed exclusively by the written itemized quotation issued after on-site measurements and material selection.'}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#252522]">
            {lang === 'hi' ? 'कोटेशन वैधता और स्वीकृति' : 'Quotation Validity & Materials'}
          </h2>
          <p>
            {lang === 'hi'
              ? 'प्रत्येक आधिकारिक PDF कोटेशन पर उसकी वैधता अवधि (जैसे 15 या 30 दिन) अंकित होती है। सामग्री की कीमतों में बाजार बदलाव के अनुसार अवधि समाप्त होने के बाद दरें संशोधित हो सकती हैं।'
              : 'Each formal PDF quotation specifies a validity period (typically 15–30 days) and details material grades, hardware allowances, and payment milestones.'}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#252522]">
            {lang === 'hi' ? 'डिज़ाइन शोकेस सूचना' : 'Design Showcase Clarification'}
          </h2>
          <p>
            {lang === 'hi'
              ? 'वेबसाइट पर स्टूडियो डिज़ाइन कॉन्सेप्ट को स्पष्ट रूप से चिह्नित किया जाता है और इन्हें पूर्ण ग्राहक प्रोजेक्ट के रूप में प्रस्तुत नहीं किया जाता।'
              : 'Studio design concepts are clearly labeled to illustrate material pairings and layout options and are never represented as completed third-party customer installations.'}
          </p>
        </div>
      </div>
    </>
  );
};
