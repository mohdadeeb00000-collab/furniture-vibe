import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator, ArrowRight, Info } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { formatInr } from '../lib/pdfQuotation';

export const CostCalculator: React.FC = () => {
  const { lang, t, localizedPath } = useLanguage();
  const { pricing, trackEvent } = useSiteData();
  const navigate = useNavigate();

  const [selectedId, setSelectedId] = useState<string>(() => pricing[0]?.id || '');
  const [quantity, setQuantity] = useState<number>(10);

  const selectedRate = useMemo(() => {
    return pricing.find((p) => p.id === selectedId) || pricing[0];
  }, [pricing, selectedId]);

  const safeQty = Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
  const baseCost = selectedRate ? safeQty * selectedRate.rateInr : 0;
  const extraCost = selectedRate ? selectedRate.additionalChargeInr : 0;
  const totalCost = baseCost + extraCost;

  const handleProceedToQuote = () => {
    if (!selectedRate) return;
    void trackEvent('calculator_use', '/pricing', lang);
    navigate(
      `${localizedPath('/quote')}?category=${encodeURIComponent(selectedRate.nameEn)}&measurements=${encodeURIComponent(
        `${safeQty} ${selectedRate.unitEn}`
      )}`
    );
  };

  if (!selectedRate) {
    return (
      <div className="bg-white border border-[#252522]/10 rounded-xl p-6 text-sm text-[#252522]/70">
        {t.common.loading}
      </div>
    );
  }

  return (
    <section aria-labelledby="cost-calculator-heading" className="bg-white border border-[#252522]/10 rounded-xl p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4 border-b border-[#252522]/10 pb-5 mb-6">
        <div>
          <h2 id="cost-calculator-heading" className="font-display text-2xl sm:text-3xl font-semibold text-[#252522]">
            {t.calculator.title}
          </h2>
          <p className="text-sm text-[#252522]/70 mt-1">{t.calculator.subtitle}</p>
        </div>
        <Calculator className="w-6 h-6 text-[#76563B] shrink-0" aria-hidden="true" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <label htmlFor="calc-category" className="block text-sm font-medium text-[#252522] mb-2">
              {t.calculator.categoryLabel}
            </label>
            <select
              id="calc-category"
              value={selectedRate.id}
              onChange={(e) => {
                setSelectedId(e.target.value);
                void trackEvent('calculator_use', '/pricing', lang);
              }}
              className="w-full px-4 py-3 bg-[#F4F0E8]/60 border border-[#252522]/15 rounded-lg text-sm text-[#252522] focus:outline-none focus:ring-2 focus:ring-[#76563B]"
            >
              {pricing.map((rate) => (
                <option key={rate.id} value={rate.id}>
                  {lang === 'hi' ? rate.nameHi : rate.nameEn} ({formatInr(rate.rateInr)} /{' '}
                  {lang === 'hi' ? rate.unitHi : rate.unitEn})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="calc-qty" className="block text-sm font-medium text-[#252522] mb-2">
              {t.calculator.measurementLabel} ({lang === 'hi' ? selectedRate.unitHi : selectedRate.unitEn})
            </label>
            <input
              id="calc-qty"
              type="number"
              min={1}
              max={10000}
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(0, Number(e.target.value)))}
              className="w-full px-4 py-3 bg-[#F4F0E8]/60 border border-[#252522]/15 rounded-lg text-sm tabular-nums text-[#252522] focus:outline-none focus:ring-2 focus:ring-[#76563B]"
            />
          </div>

          {(selectedRate.notesEn || selectedRate.notesHi) && (
            <p className="text-xs text-[#252522]/70 leading-relaxed">
              {lang === 'hi' ? selectedRate.notesHi || selectedRate.notesEn : selectedRate.notesEn}
            </p>
          )}
        </div>

        <div className="lg:col-span-5 bg-[#252522] text-[#F4F0E8] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between text-sm border-b border-[#F4F0E8]/10 pb-3">
            <span className="text-[#F4F0E8]/75">{t.calculator.rateLabel}</span>
            <span className="font-mono tabular-nums font-medium">
              {formatInr(selectedRate.rateInr)} / {lang === 'hi' ? selectedRate.unitHi : selectedRate.unitEn}
            </span>
          </div>

          <div className="flex items-center justify-between text-sm border-b border-[#F4F0E8]/10 pb-3">
            <span className="text-[#F4F0E8]/75">
              {safeQty} {lang === 'hi' ? selectedRate.unitHi : selectedRate.unitEn}
            </span>
            <span className="font-mono tabular-nums font-medium">{formatInr(baseCost)}</span>
          </div>

          {extraCost > 0 && (
            <div className="flex items-center justify-between text-sm border-b border-[#F4F0E8]/10 pb-3">
              <span className="text-[#F4F0E8]/75">
                {lang === 'hi'
                  ? selectedRate.additionalChargeLabelHi || t.calculator.additionalLabel
                  : selectedRate.additionalChargeLabelEn || t.calculator.additionalLabel}
              </span>
              <span className="font-mono tabular-nums font-medium">{formatInr(extraCost)}</span>
            </div>
          )}

          <div className="pt-1">
            <div className="text-xs text-[#C5A77D] uppercase tracking-wider">{t.calculator.totalLabel}</div>
            <div className="font-display text-4xl font-semibold text-white tabular-nums mt-1">
              {formatInr(totalCost)}
            </div>
          </div>

          <button
            type="button"
            onClick={handleProceedToQuote}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#C5A77D] text-[#252522] text-sm font-semibold rounded-lg hover:bg-white transition-colors cursor-pointer"
          >
            <span>{t.calculator.proceedQuote}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-[#252522]/10 flex items-start gap-2.5 text-xs text-[#252522]/75 leading-relaxed">
        <Info className="w-4 h-4 text-[#76563B] shrink-0 mt-0.5" aria-hidden="true" />
        <p>{t.calculator.disclaimer}</p>
      </div>
    </section>
  );
};
