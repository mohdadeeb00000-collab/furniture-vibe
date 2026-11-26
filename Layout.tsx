import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, MessageCircle, Phone, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { Logo } from './Logo';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang, setLang, t, localizedPath } = useLanguage();
  const { settings, trackEvent } = useSiteData();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    void trackEvent('page_view', location.pathname, lang);
  }, [location.pathname, lang, trackEvent]);

  const cleanWhatsapp = settings.whatsappNumber.replace(/\D/g, '');
  const hasWhatsapp = cleanWhatsapp.length >= 10;
  const whatsappHref = hasWhatsapp
    ? `https://wa.me/${cleanWhatsapp.length === 10 ? `91${cleanWhatsapp}` : cleanWhatsapp}?text=${encodeURIComponent(
        lang === 'hi'
          ? 'नमस्ते Furniture Vibe, मुझे अपने फर्नीचर प्रोजेक्ट के लिए कोटेशन चाहिए।'
          : 'Hello Furniture Vibe, I would like to discuss a custom furniture quotation in Aligarh.'
      )}`
    : localizedPath('/contact');

  const navItems = [
    { label: t.nav.home, to: localizedPath('/') },
    { label: t.nav.services, to: localizedPath('/services') },
    { label: t.nav.projects, to: localizedPath('/projects') },
    { label: t.nav.pricing, to: localizedPath('/pricing') },
    { label: t.nav.contact, to: localizedPath('/contact') },
  ];

  const isActive = (targetPath: string) => {
    if (targetPath === '/' || targetPath === '/hi') {
      return location.pathname === '/' || location.pathname === '/hi';
    }
    return location.pathname.startsWith(targetPath);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F0E8] text-[#252522]">
      {/* Slim Utility Bar (<= 36px) */}
      <div className="bg-[#252522] text-[#F4F0E8]/90 text-xs border-b border-[#C5A77D]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
          <p className="truncate">
            {lang === 'hi'
              ? 'अलीगढ़, उत्तर प्रदेश · डिज़ाइन • कारीगरी • गुणवत्ता'
              : 'Aligarh, Uttar Pradesh · Design • Craft • Quality'}
          </p>
          <div className="flex items-center gap-3 shrink-0">
            <div className="inline-flex items-center gap-1 bg-[#33332E] rounded p-0.5" role="group" aria-label="Language switcher">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 text-xs rounded transition-colors cursor-pointer whitespace-nowrap ${
                  lang === 'en' ? 'bg-[#C5A77D] text-[#252522] font-semibold' : 'text-[#F4F0E8]/80 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-2 py-0.5 text-xs rounded transition-colors cursor-pointer whitespace-nowrap ${
                  lang === 'hi' ? 'bg-[#C5A77D] text-[#252522] font-semibold' : 'text-[#F4F0E8]/80 hover:text-white'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Header: Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#F4F0E8]/95 backdrop-blur border-b border-[#252522]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <Link to={localizedPath('/')} aria-label="Furniture Vibe Home" className="shrink-0">
            <Logo />
          </Link>

          {/* Zone 2: 5 Concise Single-Line Links */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  isActive(item.to)
                    ? 'text-[#252522] border-[#76563B] font-semibold'
                    : 'text-[#252522]/75 border-transparent hover:text-[#252522] hover:border-[#C5A77D]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: 1 Primary CTA + Mobile Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={localizedPath('/quote')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg hover:bg-[#76563B] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {t.nav.getQuote}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#252522]/15 text-[#252522] hover:bg-white/60 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#F4F0E8] border-t border-[#252522]/10 px-4 py-5 space-y-1">
            {[
              { label: t.nav.home, to: localizedPath('/') },
              { label: t.nav.about, to: localizedPath('/about') },
              { label: t.nav.services, to: localizedPath('/services') },
              { label: t.nav.gallery, to: localizedPath('/gallery') },
              { label: t.nav.projects, to: localizedPath('/projects') },
              { label: t.nav.pricing, to: localizedPath('/pricing') },
              { label: t.nav.faq, to: localizedPath('/faq') },
              { label: t.nav.contact, to: localizedPath('/contact') },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#252522] hover:bg-white/70"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3">
              <Link
                to={localizedPath('/quote')}
                className="block w-full text-center px-4 py-3 bg-[#252522] text-[#F4F0E8] text-sm font-semibold rounded-lg"
              >
                {t.nav.getQuote}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Professional Footer */}
      <footer className="bg-[#252522] text-[#F4F0E8] border-t border-[#C5A77D]/20 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Logo inverted />
            <p className="text-xs text-[#C5A77D] mt-2 font-medium">{t.tagline}</p>
            <p className="text-sm text-[#F4F0E8]/75 mt-4 leading-relaxed">
              {t.footer.serviceLocation}
            </p>
            <p className="text-xs text-[#F4F0E8]/60 mt-3 leading-relaxed">
              {settings.address}
            </p>
            {settings.detailsVerified && settings.phone && !settings.phone.includes('Not configured') && (
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                onClick={() => void trackEvent('call_click', location.pathname, lang)}
                className="inline-flex items-center gap-2 text-sm text-[#C5A77D] hover:underline mt-3"
              >
                <Phone className="w-4 h-4" />
                {settings.phone}
              </a>
            )}
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-white mb-4">{t.footer.quickLinks}</h2>
            <ul className="space-y-2.5 text-sm text-[#F4F0E8]/75">
              <li><Link to={localizedPath('/')} className="hover:text-[#C5A77D] transition-colors">{t.nav.home}</Link></li>
              <li><Link to={localizedPath('/about')} className="hover:text-[#C5A77D] transition-colors">{t.nav.about}</Link></li>
              <li><Link to={localizedPath('/gallery')} className="hover:text-[#C5A77D] transition-colors">{t.nav.gallery}</Link></li>
              <li><Link to={localizedPath('/projects')} className="hover:text-[#C5A77D] transition-colors">{t.nav.projects}</Link></li>
              <li><Link to={localizedPath('/pricing')} className="hover:text-[#C5A77D] transition-colors">{t.nav.pricing}</Link></li>
              <li><Link to={localizedPath('/quote')} className="hover:text-[#C5A77D] transition-colors">{t.nav.getQuote}</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-white mb-4">{t.footer.servicesLinks}</h2>
            <ul className="space-y-2.5 text-sm text-[#F4F0E8]/75">
              <li><Link to={localizedPath('/services/modular-kitchen')} className="hover:text-[#C5A77D] transition-colors">{lang === 'hi' ? 'मॉड्यूलर किचन' : 'Modular Kitchen'}</Link></li>
              <li><Link to={localizedPath('/services/wardrobe-almirah')} className="hover:text-[#C5A77D] transition-colors">{lang === 'hi' ? 'वॉर्डरोब और अलमारी' : 'Wardrobe & Almirah'}</Link></li>
              <li><Link to={localizedPath('/services/office-furniture')} className="hover:text-[#C5A77D] transition-colors">{lang === 'hi' ? 'ऑफिस फर्नीचर' : 'Office Furniture'}</Link></li>
              <li><Link to={localizedPath('/services/bedroom-furniture')} className="hover:text-[#C5A77D] transition-colors">{lang === 'hi' ? 'बेडरूम फर्नीचर' : 'Bedroom Furniture'}</Link></li>
              <li><Link to={localizedPath('/services/tv-units')} className="hover:text-[#C5A77D] transition-colors">{lang === 'hi' ? 'टीवी यूनिट' : 'TV Units'}</Link></li>
              <li><Link to={localizedPath('/services/custom-furniture')} className="hover:text-[#C5A77D] transition-colors">{lang === 'hi' ? 'कस्टम फर्नीचर' : 'Custom Furniture'}</Link></li>
              <li><Link to={localizedPath('/services/drawers-cabinets')} className="hover:text-[#C5A77D] transition-colors">{lang === 'hi' ? 'ड्रॉअर और कैबिनेट' : 'Drawers & Cabinets'}</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-white mb-4">{t.footer.legalLinks}</h2>
            <ul className="space-y-2.5 text-sm text-[#F4F0E8]/75">
              <li><Link to={localizedPath('/contact')} className="hover:text-[#C5A77D] transition-colors">{t.nav.contact}</Link></li>
              <li><Link to={localizedPath('/faq')} className="hover:text-[#C5A77D] transition-colors">{t.nav.faq}</Link></li>
              <li><Link to={localizedPath('/privacy-policy')} className="hover:text-[#C5A77D] transition-colors">{lang === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'}</Link></li>
              <li><Link to={localizedPath('/terms-and-conditions')} className="hover:text-[#C5A77D] transition-colors">{lang === 'hi' ? 'नियम एवं शर्तें' : 'Terms & Conditions'}</Link></li>
              <li><a href="/sitemap.xml" className="hover:text-[#C5A77D] transition-colors">XML Sitemap</a></li>
              <li><Link to="/admin/login" className="hover:text-[#C5A77D] transition-colors">{t.nav.admin}</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#F4F0E8]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F4F0E8]/60">
            <p>© {new Date().getFullYear()} {settings.businessName || 'Furniture Vibe'}. {t.footer.rights}</p>
            <p>Aligarh, Uttar Pradesh · INR (₹)</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp CTA */}
      <div className="fixed bottom-5 right-5 z-40">
        {hasWhatsapp ? (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => void trackEvent('whatsapp_click', location.pathname, lang)}
            aria-label={t.contact.whatsappCta}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#252522] text-[#F4F0E8] border border-[#C5A77D]/40 shadow-lg hover:bg-[#76563B] transition-colors text-xs font-semibold"
          >
            <MessageCircle className="w-4 h-4 text-[#C5A77D]" />
            <span className="hidden sm:inline">{t.contact.whatsappCta}</span>
          </a>
        ) : (
          <Link
            to={localizedPath('/quote')}
            aria-label={t.nav.getQuote}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#252522] text-[#F4F0E8] border border-[#C5A77D]/40 shadow-lg hover:bg-[#76563B] transition-colors text-xs font-semibold"
          >
            <MessageCircle className="w-4 h-4 text-[#C5A77D]" />
            <span className="hidden sm:inline">{t.nav.getQuote}</span>
          </Link>
        )}
      </div>
    </div>
  );
};
