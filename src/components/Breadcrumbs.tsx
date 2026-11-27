import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

interface BreadcrumbItem {
  label: string;
  to?: string;
}

export const Breadcrumbs: React.FC<{ items: BreadcrumbItem[] }> = ({ items }) => {
  const { localizedPath } = useLanguage();

  return (
    <nav aria-label="Breadcrumb" className="text-xs text-[#252522]/65 mb-5">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, idx) => (
          <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-2">
            {idx > 0 && <span aria-hidden="true">/</span>}
            {item.to ? (
              <Link to={localizedPath(item.to)} className="hover:text-[#252522] underline-offset-2 hover:underline">
                {item.label}
              </Link>
            ) : (
              <span className="text-[#252522] font-medium">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};
