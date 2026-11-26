import React from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';

export const NotFoundPage: React.FC = () => {
  const { t, localizedPath } = useLanguage();

  return (
    <>
      <SeoHead
        title="404 – Page Not Found | Furniture Vibe"
        description="The requested page could not be found on Furniture Vibe."
        noindex
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <p className="font-mono text-sm text-[#76563B] mb-2">404</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#252522]">
          {t.common.notFoundTitle}
        </h1>
        <p className="text-sm text-[#252522]/75 mt-3 max-w-md mx-auto">
          {t.common.notFoundDesc}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to={localizedPath('/')}
            className="px-6 py-3 bg-[#252522] text-[#F4F0E8] text-sm font-semibold rounded-lg hover:bg-[#76563B] transition-colors"
          >
            {t.common.backHome}
          </Link>
          <Link
            to={localizedPath('/services')}
            className="px-6 py-3 border border-[#252522]/20 text-[#252522] text-sm font-semibold rounded-lg hover:bg-white transition-colors"
          >
            {t.nav.services}
          </Link>
        </div>
      </div>
    </>
  );
};
