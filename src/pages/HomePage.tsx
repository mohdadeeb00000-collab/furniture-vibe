import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, MessageCircle, ShieldCheck, Star } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { GENERATED_IMAGES } from '../data/defaultCatalog';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';

export const HomePage: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();
  const { services, projects, reviews, settings, trackEvent } = useSiteData();

  const featuredServices = services.filter((s) => s.featured).slice(0, 6);
  const displayServices = featuredServices.length > 0 ? featuredServices : services.slice(0, 6);
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const genuineCompletedProjects = projects.filter((p) => p.isGenuineCompleted);

  const cleanWhatsapp = settings.whatsappNumber.replace(/\D/g, '');
  const hasWhatsapp = cleanWhatsapp.length >= 10;
  const whatsappUrl = hasWhatsapp
    ? `https://wa.me/${cleanWhatsapp.length === 10 ? `91${cleanWhatsapp}` : cleanWhatsapp}?text=${encodeURIComponent(
        lang === 'hi'
          ? 'नमस्ते Furniture Vibe, मुझे अपने फर्नीचर प्रोजेक्ट की जानकारी चाहिए।'
          : 'Hello Furniture Vibe, I would like to enquire about custom furniture work in Aligarh.'
      )}`
    : localizedPath('/quote');

  const homeFaqs =
    lang === 'hi'
      ? [
          {
            q: 'क्या Furniture Vibe अलीगढ़ में साइट विजिट और माप की सुविधा देता है?',
            a: 'हां, हम अलीगढ़ और आसपास के क्षेत्रों में साइट माप और आवश्यकता समझने के लिए विजिट करते हैं।',
          },
          {
            q: 'अंतिम कोटेशन किन बातों पर निर्भर करता है?',
            a: 'अंतिम कोटेशन सटीक माप, प्लाईवुड या लकड़ी की श्रेणी (BWP/BWR/HDHMR), लैमिनेट या विनियर, हार्डवेयर ब्रांड और इंस्टॉलेशन आवश्यकताओं पर निर्भर करता है।',
          },
          {
            q: 'क्या मैं अपने डिज़ाइन या फोटो के अनुसार कस्टम फर्नीचर बनवा सकता हूँ?',
            a: 'हां, आप मुफ्त कोटेशन फॉर्म में रेफरेंस फोटो अपलोड कर सकते हैं और हम उसी के अनुरूप निर्माण करते हैं।',
          },
        ]
      : [
          {
            q: 'Does Furniture Vibe provide on-site measurement in Aligarh?',
            a: 'Yes. Our contracting team visits sites across Aligarh, Uttar Pradesh to take exact measurements and inspect wall/moisture conditions before preparing a quotation.',
          },
          {
            q: 'What determines the final quotation cost?',
            a: 'Final pricing depends on exact measurements, plywood or timber grade (BWP, BWR, HDHMR, Sagwan), laminate or veneer finish, hardware brand, and installation scope.',
          },
          {
            q: 'Can I request custom designs from a reference photo?',
            a: 'Yes. You can upload a reference image directly in our Get Free Quotation form and we will tailor dimensions and materials to your room.',
          },
        ];

  return (
    <>
      <SeoHead
        title={
          lang === 'hi'
            ? 'Furniture Vibe – अलीगढ़ में कस्टम फर्नीचर और मॉड्यूलर किचन कॉन्ट्रैक्टर'
            : 'Furniture Vibe – Custom Furniture Contractor in Aligarh'
        }
        description={
          lang === 'hi'
            ? 'अलीगढ़, उत्तर प्रदेश में मॉड्यूलर किचन, वॉर्डरोब, ऑफिस और कस्टम फर्नीचर कॉन्ट्रैक्टर। सटीक माप और पारदर्शी PDF कोटेशन।'
            : 'Design, Craft & Quality. Bespoke modular kitchens, wardrobes, office furniture, and custom woodwork contractor in Aligarh, Uttar Pradesh.'
        }
        faqs={homeFaqs.map((f) => ({ question: f.q, answer: f.a }))}
      />

      {/* 1. Hero Banner (Balanced 2-Column Editorial Split) */}
      <section className="border-b border-[#252522]/10 bg-[#F4F0E8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wide text-[#76563B] mb-4">
              {t.hero.eyebrow}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#252522] leading-[1.08] [text-wrap:balance]">
              {t.hero.title}
            </h1>
            <p className="text-base sm:text-lg text-[#252522]/75 leading-relaxed mt-5 max-w-xl">
              {t.hero.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={localizedPath('/quote')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#252522] text-[#F4F0E8] text-sm font-semibold rounded-lg hover:bg-[#76563B] transition-colors whitespace-nowrap"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={localizedPath('/pricing')}
                className="inline-flex items-center justify-center px-6 py-3.5 border border-[#252522]/25 text-[#252522] text-sm font-semibold rounded-lg hover:bg-white transition-colors whitespace-nowrap"
              >
                {t.hero.secondaryCta}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] lg:min-h-[440px] rounded-xl overflow-hidden border border-[#252522]/10 bg-white">
              <ResilientImage
                src={GENERATED_IMAGES.hero}
                alt="Bespoke matte charcoal modular kitchen and walnut woodwork interior by Furniture Vibe"
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Clean 4-column Architectural Spec Strip */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-[#252522]/10 pt-8">
            <div>
              <p className="text-xs text-[#76563B] font-semibold">
                {lang === 'hi' ? 'सेवा क्षेत्र' : 'Primary Service Area'}
              </p>
              <p className="text-sm font-semibold text-[#252522] mt-1">
                {lang === 'hi' ? 'अलीगढ़, उत्तर प्रदेश' : 'Aligarh, Uttar Pradesh'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#76563B] font-semibold">
                {lang === 'hi' ? 'प्रारंभिक किचन दर' : 'Kitchen Base Example'}
              </p>
              <p className="text-sm font-semibold text-[#252522] tabular-nums mt-1">
                {lang === 'hi' ? '₹350 / रनिंग फीट से' : 'From ₹350 / running ft'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#76563B] font-semibold">
                {lang === 'hi' ? 'प्रारंभिक अलमारी दर' : 'Almirah Base Example'}
              </p>
              <p className="text-sm font-semibold text-[#252522] tabular-nums mt-1">
                {lang === 'hi' ? '₹250 / वर्ग फीट से' : 'From ₹250 / sq ft'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#76563B] font-semibold">
                {lang === 'hi' ? 'कोटेशन प्रारूप' : 'Quotation Format'}
              </p>
              <p className="text-sm font-semibold text-[#252522] mt-1">
                {lang === 'hi' ? 'विस्तृत PDF एस्टीमेट' : 'Itemized PDF Estimate'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Brand Introduction & Craftsmanship */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5">
          <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#252522]/10 bg-white">
            <ResilientImage
              src={GENERATED_IMAGES.craftsmanship}
              alt="Furniture Vibe precision joinery and timber craftsmanship"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-semibold text-[#76563B]">{t.tagline}</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252522] [text-wrap:balance]">
            {t.home.introTitle}
          </h2>
          <p className="text-base text-[#252522]/80 leading-relaxed max-w-2xl">
            {t.home.introBody}
          </p>
          <div className="pt-2 flex flex-wrap gap-6 text-sm text-[#252522]">
            <Link to={localizedPath('/about')} className="font-semibold text-[#76563B] hover:underline inline-flex items-center gap-1.5">
              <span>{t.nav.about}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to={localizedPath('/gallery')} className="font-semibold text-[#252522] hover:underline inline-flex items-center gap-1.5">
              <span>{t.nav.gallery}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Featured Services & Popular Categories */}
      <section className="bg-white border-y border-[#252522]/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252522]">
                {t.home.servicesTitle}
              </h2>
              <p className="text-sm text-[#252522]/70 mt-2 max-w-xl">{t.home.servicesSub}</p>
            </div>
            <Link
              to={localizedPath('/services')}
              className="text-sm font-semibold text-[#76563B] hover:underline inline-flex items-center gap-1.5 shrink-0"
            >
              <span>{lang === 'hi' ? 'सभी 7 सेवाएं देखें' : 'View All 7 Services'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayServices.map((svc) => (
              <Link
                key={svc.id}
                to={localizedPath(`/services/${svc.slug}`)}
                className="group bg-[#F4F0E8]/55 border border-[#252522]/10 rounded-xl overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#252522]/5">
                  <ResilientImage
                    src={svc.imageUrl}
                    alt={lang === 'hi' ? svc.titleHi : svc.titleEn}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#252522]">
                      {lang === 'hi' ? svc.titleHi : svc.titleEn}
                    </h3>
                    <p className="text-sm text-[#252522]/75 mt-2 line-clamp-2 leading-relaxed">
                      {lang === 'hi' ? svc.shortDescHi : svc.shortDescEn}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#252522]/10 flex items-center justify-between text-xs font-semibold text-[#76563B]">
                    <span>{t.common.learnMore}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Projects / Studio Concepts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252522]">
              {t.home.projectsTitle}
            </h2>
            <p className="text-sm text-[#252522]/70 mt-2 max-w-2xl">
              {genuineCompletedProjects.length > 0
                ? t.home.projectsSub
                : lang === 'hi'
                ? 'नीचे हमारे स्टूडियो डिज़ाइन कॉन्सेप्ट दिए गए हैं। वास्तविक पूर्ण ग्राहक प्रोजेक्ट्स एडमिन द्वारा जोड़ने के बाद यहां प्रदर्शित किए जाते हैं।'
                : 'Showing transparent Studio Design Concepts below. Verified completed customer projects appear here once published by our team.'}
            </p>
          </div>
          <Link
            to={localizedPath('/projects')}
            className="text-sm font-semibold text-[#76563B] hover:underline inline-flex items-center gap-1.5 shrink-0"
          >
            <span>{t.nav.projects}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredProjects.map((project) => (
            <Link
              key={project.id}
              to={localizedPath(`/projects/${project.slug}`)}
              className="group bg-white border border-[#252522]/10 rounded-xl overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#252522]/5">
                <ResilientImage
                  src={project.coverImageUrl}
                  alt={lang === 'hi' ? project.titleHi : project.titleEn}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#76563B] font-medium">
                    {project.category} ·{' '}
                    {project.isGenuineCompleted ? t.common.genuineBadge : t.common.conceptBadge}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#252522] mt-1.5">
                    {lang === 'hi' ? project.titleHi : project.titleEn}
                  </h3>
                  <p className="text-sm text-[#252522]/75 mt-2 line-clamp-2 leading-relaxed">
                    {lang === 'hi' ? project.summaryHi : project.summaryEn}
                  </p>
                </div>
                <p className="text-xs text-[#252522]/60 mt-4 pt-3 border-t border-[#252522]/10">
                  {project.location}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Why Choose Us + Work Process */}
      <section className="bg-[#252522] text-[#F4F0E8] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white mb-8">
              {t.home.whyTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {t.home.whyPoints.map((pt, i) => (
                <div key={i} className="border border-[#F4F0E8]/15 rounded-xl p-6 bg-[#2E2E2A]">
                  <Check className="w-5 h-5 text-[#C5A77D] mb-3" aria-hidden="true" />
                  <h3 className="font-display text-xl font-semibold text-white">{pt.title}</h3>
                  <p className="text-sm text-[#F4F0E8]/75 mt-2 leading-relaxed">{pt.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#F4F0E8]/15 pt-12">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white mb-8">
              {t.home.processTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {t.home.processSteps.map((st) => (
                <div key={st.step} className="space-y-2">
                  <span className="font-mono text-sm text-[#C5A77D] tabular-nums">{st.step}.</span>
                  <h3 className="font-display text-xl font-semibold text-white">{st.title}</h3>
                  <p className="text-sm text-[#F4F0E8]/75 leading-relaxed">{st.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Genuine Customer Reviews (Only rendered when admin-verified genuine reviews exist) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-b border-[#252522]/10">
        <div className="flex items-center gap-2.5 mb-6">
          <ShieldCheck className="w-5 h-5 text-[#76563B]" aria-hidden="true" />
          <h2 className="font-display text-3xl font-semibold text-[#252522]">
            {t.home.reviewsTitle}
          </h2>
        </div>

        {reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <article key={rev.id} className="bg-white border border-[#252522]/10 rounded-xl p-6">
                <div className="flex items-center gap-1 text-[#76563B] mb-3" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-[#252522]/85 leading-relaxed">
                  “{lang === 'hi' ? rev.commentHi || rev.commentEn : rev.commentEn}”
                </p>
                <p className="text-xs font-semibold text-[#252522] mt-4">
                  {rev.customerName} · {rev.city} · {rev.projectType}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#252522]/70 bg-white border border-[#252522]/10 rounded-xl p-6">
            {t.home.reviewsEmpty}
          </p>
        )}
      </section>

      {/* 7. Quick FAQ & Final CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <h2 className="font-display text-3xl font-semibold text-[#252522] mb-6">
            {t.home.faqTitle}
          </h2>
          <div className="divide-y divide-[#252522]/10 border-y border-[#252522]/10">
            {homeFaqs.map((item, idx) => (
              <div key={idx} className="py-4">
                <h3 className="text-sm font-semibold text-[#252522]">{item.q}</h3>
                <p className="text-sm text-[#252522]/75 mt-1.5 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-5">
            <Link to={localizedPath('/faq')} className="text-sm font-semibold text-[#76563B] hover:underline">
              {lang === 'hi' ? 'सभी प्रश्न पढ़ें →' : 'Read all FAQs →'}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#252522] text-[#F4F0E8] rounded-xl p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs text-[#C5A77D] font-semibold">Aligarh, Uttar Pradesh</p>
            <h2 className="font-display text-3xl font-semibold text-white mt-2">
              {t.home.ctaTitle}
            </h2>
            <p className="text-sm text-[#F4F0E8]/75 mt-3 leading-relaxed">{t.home.ctaBody}</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to={localizedPath('/quote')}
              className="px-5 py-3 bg-[#C5A77D] text-[#252522] text-sm font-semibold rounded-lg hover:bg-white transition-colors"
            >
              {t.home.ctaButton}
            </Link>
            <a
              href={whatsappUrl}
              target={hasWhatsapp ? '_blank' : undefined}
              rel={hasWhatsapp ? 'noopener noreferrer' : undefined}
              onClick={() => void trackEvent('whatsapp_click', '/', lang)}
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#F4F0E8]/25 text-[#F4F0E8] text-sm font-semibold rounded-lg hover:bg-[#F4F0E8]/10 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#C5A77D]" />
              <span>{t.contact.whatsappCta}</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
};
