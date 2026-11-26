import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getTranslations } from '../i18n/translations';
import type { Language } from '../types/furniture';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: ReturnType<typeof getTranslations>;
  localizedPath: (enPath: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const [lang, setLangState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      if (window.location.pathname === '/hi' || window.location.pathname.startsWith('/hi/')) {
        return 'hi';
      }
      const saved = window.localStorage.getItem('fv_lang');
      if (saved === 'hi' || saved === 'en') return saved;
    }
    return 'en';
  });

  useEffect(() => {
    const isHiRoute = location.pathname === '/hi' || location.pathname.startsWith('/hi/');
    if (isHiRoute && lang !== 'hi') {
      setLangState('hi');
    }
  }, [location.pathname, lang]);

  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    try {
      window.localStorage.setItem('fv_lang', lang);
    } catch {
      // ignore storage failure
    }
  }, [lang]);

  const setLang = (nextLang: Language) => {
    setLangState(nextLang);
    const currentPath = location.pathname;
    if (currentPath.startsWith('/admin')) return;

    if (nextLang === 'hi') {
      if (currentPath === '/') {
        navigate('/hi', { replace: false });
      } else if (!currentPath.startsWith('/hi/') && currentPath !== '/hi') {
        navigate(`/hi${currentPath}`, { replace: false });
      }
    } else {
      if (currentPath === '/hi') {
        navigate('/', { replace: false });
      } else if (currentPath.startsWith('/hi/')) {
        navigate(currentPath.slice(3) || '/', { replace: false });
      }
    }
  };

  const toggleLang = () => {
    setLang(lang === 'en' ? 'hi' : 'en');
  };

  const localizedPath = (enPath: string) => {
    const clean = enPath.startsWith('/') ? enPath : `/${enPath}`;
    if (clean.startsWith('/admin')) return clean;
    if (lang === 'hi') {
      return clean === '/' ? '/hi' : `/hi${clean}`;
    }
    return clean;
  };

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      t: getTranslations(lang),
      localizedPath,
    }),
    [lang, location.pathname]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
