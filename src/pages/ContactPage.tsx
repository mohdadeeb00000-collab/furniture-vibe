import React from 'react';
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { QuotationForm } from '../components/QuotationForm';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';

export const ContactPage: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();
  const { settings, trackEvent } = useSiteData();

  const cleanWhatsapp = settings.whatsappNumber.replace(/\D/g, '');
  const hasWhatsapp = cleanWhatsapp.length >= 10;
  const hasPhone = Boolean(settings.phone && !settings.phone.includes('Not configured'));
  const hasEmail = Boolean(settings.email && !settings.email.includes('Configure'));

  const whatsappUrl = hasWhatsapp
    ? `https://wa.me/${cleanWhatsapp.length === 10 ? `91${cleanWhatsapp}` : cleanWhatsapp}?text=${encodeURIComponent(
        lang === 'hi'
          ? 'नमस्ते Furniture Vibe, मुझे अलीगढ़ में फर्नीचर कार्य के बारे में बात करनी है।'
          : 'Hello Furniture Vibe, I would like to discuss a furniture project in Aligarh.'
      )}`
    : undefined;

  return (
    <>
      <SeoHead
        title={lang === 'hi' ? 'संपर्क करें | Furniture Vibe अलीगढ़' : 'Contact Us | Furniture Vibe Aligarh'}
        description={
          lang === 'hi'
            ? 'अलीगढ़, उत्तर प्रदेश में मॉड्यूलर किचन, वॉर्डरोब और कस्टम फर्नीचर के लिए Furniture Vibe से संपर्क करें।'
            : 'Contact Furniture Vibe in Aligarh, Uttar Pradesh for modular kitchen, wardrobe, and custom furniture contracting enquiries.'
        }
        breadcrumbs={[
          { name: t.nav.home, path: localizedPath('/') },
          { name: t.nav.contact, path: localizedPath('/contact') },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: t.nav.home, to: '/' }, { label: t.nav.contact }]} />

        <div className="max-w-3xl mb-10">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#252522]">
            {t.contact.title}
          </h1>
          <p className="text-base text-[#252522]/75 mt-3">{t.contact.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#252522]/10 rounded-xl p-6 space-y-5">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#76563B] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-[#252522]">
                    {lang === 'hi' ? 'सेवा स्थान और पता' : 'Location & Service Areas'}
                  </h2>
                  <p className="text-sm text-[#252522]/75 mt-1">{settings.address}</p>
                  <p className="text-xs text-[#252522]/65 mt-1">{settings.serviceAreas}</p>
                  {settings.googleMapsUrl && (
                    <a
                      href={settings.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#76563B] hover:underline mt-2"
                    >
                      <span>{t.contact.openMaps}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-[#252522]/10 pt-4">
                <Clock className="w-5 h-5 text-[#76563B] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-[#252522]">
                    {lang === 'hi' ? 'कार्य समय' : 'Business Hours'}
                  </h2>
                  <p className="text-sm text-[#252522]/75 mt-1">{settings.businessHours}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-[#252522]/10 pt-4">
                <Phone className="w-5 h-5 text-[#76563B] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-[#252522]">
                    {lang === 'hi' ? 'फोन और WhatsApp' : 'Phone & WhatsApp'}
                  </h2>
                  {hasPhone ? (
                    <a
                      href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                      onClick={() => void trackEvent('call_click', '/contact', lang)}
                      className="block text-sm font-semibold text-[#252522] hover:text-[#76563B] mt-1 font-mono"
                    >
                      {settings.phone}
                    </a>
                  ) : (
                    <p className="text-xs text-[#252522]/65 mt-1">{t.contact.notConfigured}</p>
                  )}

                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => void trackEvent('whatsapp_click', '/contact', lang)}
                      className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg hover:bg-[#76563B] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[#C5A77D]" />
                      <span>{t.contact.whatsappCta}</span>
                    </a>
                  )}
                </div>
              </div>

              {hasEmail && (
                <div className="flex items-start gap-3 border-t border-[#252522]/10 pt-4">
                  <Mail className="w-5 h-5 text-[#76563B] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-sm font-semibold text-[#252522]">Email</h2>
                    <a href={`mailto:${settings.email}`} className="text-sm text-[#76563B] hover:underline mt-1 block">
                      {settings.email}
                    </a>
                  </div>
                </div>
              )}

              {(settings.instagramUrl || settings.facebookUrl || settings.youtubeUrl || settings.googleBusinessProfileUrl) && (
                <div className="border-t border-[#252522]/10 pt-4 flex flex-wrap gap-3 text-xs font-semibold text-[#76563B]">
                  {settings.googleBusinessProfileUrl && (
                    <a href={settings.googleBusinessProfileUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      Google Business Profile
                    </a>
                  )}
                  {settings.instagramUrl && (
                    <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      Instagram
                    </a>
                  )}
                  {settings.facebookUrl && (
                    <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      Facebook
                    </a>
                  )}
                  {settings.youtubeUrl && (
                    <a href={settings.youtubeUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      YouTube
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <QuotationForm sourcePage="/contact" />
          </div>
        </div>
      </div>
    </>
  );
};
