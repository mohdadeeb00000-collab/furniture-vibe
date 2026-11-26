import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Upload, AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

interface QuotationFormProps {
  defaultCategory?: string;
  defaultMeasurements?: string;
  sourcePage?: string;
}

export const QuotationForm: React.FC<QuotationFormProps> = ({
  defaultCategory = '',
  defaultMeasurements = '',
  sourcePage = '/quote',
}) => {
  const { lang, t } = useLanguage();
  const { services, trackEvent } = useSiteData();

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Aligarh');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState(defaultCategory || 'Modular Kitchen');
  const [measurements, setMeasurements] = useState(defaultMeasurements);
  const [materialPreference, setMaterialPreference] = useState('');
  const [budget, setBudget] = useState('');
  const [requirements, setRequirements] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [formLoadedAt] = useState(() => Date.now());

  const [uploadingImage, setUploadingImage] = useState(false);
  const [referenceImageUrl, setReferenceImageUrl] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  useEffect(() => {
    if (defaultCategory) setCategory(defaultCategory);
    if (defaultMeasurements) setMeasurements(defaultMeasurements);
  }, [defaultCategory, defaultMeasurements]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setError(t.quoteForm.errors.imageInvalidType);
      e.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError(t.quoteForm.errors.imageTooLarge);
      e.target.value = '';
      return;
    }

    setUploadingImage(true);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataUrl: dataBase64,
        }),
      });

      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        throw new Error(json.error || t.quoteForm.errors.imageInvalidType);
      }

      setReferenceImageUrl(json.url);
      setUploadedFileName(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.quoteForm.errors.imageInvalidType);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanMobile = mobile.replace(/\D/g, '');
    const cleanCity = city.trim();

    if (cleanName.length < 2) {
      setError(t.quoteForm.errors.nameRequired);
      return;
    }
    if (!/^[6-9][0-9]{9}$/.test(cleanMobile)) {
      setError(t.quoteForm.errors.mobileInvalid);
      return;
    }
    if (cleanCity.length < 2) {
      setError(t.quoteForm.errors.cityRequired);
      return;
    }
    if (!category.trim()) {
      setError(t.quoteForm.errors.categoryRequired);
      return;
    }

    setSubmitting(true);
    try {
      // Server-side rate limit + spam/honeypot preflight validation
      const preflightRes = await fetch('/api/enquiries/preflight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          mobile: cleanMobile,
          city: cleanCity,
          category,
          honeypot,
          elapsedMs: Date.now() - formLoadedAt,
        }),
      });

      const preflight = (await preflightRes.json()) as { ok?: boolean; error?: string };
      if (!preflightRes.ok || !preflight.ok) {
        throw new Error(preflight.error || t.quoteForm.errors.submitFailed);
      }

      const enquiryId = `enq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      const enquiryCode = `FV-${Date.now().toString().slice(-6)}`;

      const payload: Record<string, unknown> = {
        enquiryCode,
        name: cleanName.slice(0, 120),
        mobile: cleanMobile,
        city: cleanCity.slice(0, 100),
        category: category.slice(0, 100),
        status: 'New',
        sourcePage: sourcePage.slice(0, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (email.trim()) payload.email = email.trim().slice(0, 160);
      if (address.trim()) payload.address = address.trim().slice(0, 400);
      if (measurements.trim()) payload.measurements = measurements.trim().slice(0, 200);
      if (materialPreference.trim()) payload.materialPreference = materialPreference.trim().slice(0, 120);
      if (budget.trim()) payload.budget = budget.trim().slice(0, 100);
      if (referenceImageUrl.trim()) payload.referenceImageUrl = referenceImageUrl.trim().slice(0, 500);
      if (requirements.trim()) payload.requirements = requirements.trim().slice(0, 2000);

      try {
        await setDoc(doc(db, 'enquiries', enquiryId), payload);
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.CREATE, `enquiries/${enquiryId}`);
      }

      void trackEvent('enquiry_submit', sourcePage, lang);
      setSubmittedCode(enquiryCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.quoteForm.errors.submitFailed);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedCode) {
    return (
      <div className="bg-white border border-[#252522]/15 rounded-xl p-8 text-center">
        <CheckCircle2 className="w-12 h-12 text-[#76563B] mx-auto mb-4" aria-hidden="true" />
        <h3 className="font-display text-3xl font-semibold text-[#252522]">
          {t.quoteForm.successTitle}
        </h3>
        <p className="text-sm text-[#252522]/75 max-w-md mx-auto mt-2 leading-relaxed">
          {t.quoteForm.successBody}
        </p>
        <div className="mt-5 inline-block px-5 py-2.5 bg-[#F4F0E8] border border-[#C5A77D] rounded-lg font-mono text-base font-semibold text-[#252522] tabular-nums">
          {submittedCode}
        </div>
        <div className="mt-6">
          <button
            type="button"
            onClick={() => {
              setSubmittedCode(null);
              setName('');
              setMobile('');
              setEmail('');
              setAddress('');
              setMeasurements('');
              setMaterialPreference('');
              setBudget('');
              setRequirements('');
              setReferenceImageUrl('');
              setUploadedFileName('');
            }}
            className="px-5 py-2.5 text-xs font-semibold border border-[#252522]/20 rounded-lg hover:bg-[#F4F0E8] transition-colors cursor-pointer"
          >
            {lang === 'hi' ? 'नया अनुरोध भेजें' : 'Submit Another Request'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-[#252522]/10 rounded-xl p-6 sm:p-8 space-y-5"
    >
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#252522]">
          {t.quoteForm.title}
        </h2>
        <p className="text-sm text-[#252522]/70 mt-1">{t.quoteForm.subtitle}</p>
      </div>

      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="fv-company-website">Website</label>
        <input
          id="fv-company-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-900 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="q-name" className="block text-xs font-semibold text-[#252522] mb-1.5">
            {t.quoteForm.name}
          </label>
          <input
            id="q-name"
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F4F0E8]/50 border border-[#252522]/15 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#76563B]"
          />
        </div>

        <div>
          <label htmlFor="q-mobile" className="block text-xs font-semibold text-[#252522] mb-1.5">
            {t.quoteForm.mobile}
          </label>
          <input
            id="q-mobile"
            type="tel"
            required
            inputMode="numeric"
            maxLength={10}
            placeholder="98XXXXXXXX"
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
            className="w-full px-3.5 py-2.5 bg-[#F4F0E8]/50 border border-[#252522]/15 rounded-lg text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#76563B]"
          />
        </div>

        <div>
          <label htmlFor="q-email" className="block text-xs font-semibold text-[#252522] mb-1.5">
            {t.quoteForm.email}
          </label>
          <input
            id="q-email"
            type="email"
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F4F0E8]/50 border border-[#252522]/15 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#76563B]"
          />
        </div>

        <div>
          <label htmlFor="q-city" className="block text-xs font-semibold text-[#252522] mb-1.5">
            {t.quoteForm.city}
          </label>
          <input
            id="q-city"
            type="text"
            required
            maxLength={100}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F4F0E8]/50 border border-[#252522]/15 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#76563B]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="q-address" className="block text-xs font-semibold text-[#252522] mb-1.5">
          {t.quoteForm.address}
        </label>
        <input
          id="q-address"
          type="text"
          maxLength={400}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-[#F4F0E8]/50 border border-[#252522]/15 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#76563B]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="q-category" className="block text-xs font-semibold text-[#252522] mb-1.5">
            {t.quoteForm.category}
          </label>
          <select
            id="q-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F4F0E8]/50 border border-[#252522]/15 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#76563B]"
          >
            {services.map((svc) => (
              <option key={svc.id} value={svc.titleEn}>
                {lang === 'hi' ? svc.titleHi : svc.titleEn}
              </option>
            ))}
            <option value="Full Home Woodwork">
              {lang === 'hi' ? 'पूरा घर वुडवर्क' : 'Full Home Woodwork'}
            </option>
          </select>
        </div>

        <div>
          <label htmlFor="q-measurements" className="block text-xs font-semibold text-[#252522] mb-1.5">
            {t.quoteForm.measurements}
          </label>
          <input
            id="q-measurements"
            type="text"
            maxLength={200}
            value={measurements}
            onChange={(e) => setMeasurements(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F4F0E8]/50 border border-[#252522]/15 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#76563B]"
          />
        </div>

        <div>
          <label htmlFor="q-material" className="block text-xs font-semibold text-[#252522] mb-1.5">
            {t.quoteForm.material}
          </label>
          <input
            id="q-material"
            type="text"
            maxLength={120}
            placeholder={lang === 'hi' ? 'जैसे BWP प्लाई, टीक विनियर, एक्रेलिक' : 'e.g., BWP Marine Ply, Teak Veneer, Acrylic'}
            value={materialPreference}
            onChange={(e) => setMaterialPreference(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F4F0E8]/50 border border-[#252522]/15 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#76563B]"
          />
        </div>

        <div>
          <label htmlFor="q-budget" className="block text-xs font-semibold text-[#252522] mb-1.5">
            {t.quoteForm.budget}
          </label>
          <input
            id="q-budget"
            type="text"
            maxLength={100}
            placeholder={lang === 'hi' ? 'जैसे ₹50,000 – ₹1,50,000' : 'e.g., ₹50,000 – ₹1,50,000'}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F4F0E8]/50 border border-[#252522]/15 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#76563B]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="q-image" className="block text-xs font-semibold text-[#252522] mb-1.5">
          {t.quoteForm.referenceImage}
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F4F0E8] border border-[#252522]/20 rounded-lg text-xs font-semibold text-[#252522] hover:bg-[#C5A77D]/20 transition-colors cursor-pointer">
            <Upload className="w-4 h-4 text-[#76563B]" />
            <span>{uploadingImage ? t.common.loading : uploadedFileName || (lang === 'hi' ? 'फ़ाइल चुनें' : 'Upload Image')}</span>
            <input
              id="q-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="sr-only"
            />
          </label>
          {referenceImageUrl && (
            <span className="text-xs text-[#76563B] font-medium">
              {lang === 'hi' ? 'अपलोड सफल' : 'Image attached'}
            </span>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="q-requirements" className="block text-xs font-semibold text-[#252522] mb-1.5">
          {t.quoteForm.requirements}
        </label>
        <textarea
          id="q-requirements"
          rows={4}
          maxLength={2000}
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-[#F4F0E8]/50 border border-[#252522]/15 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#76563B]"
        />
      </div>

      <button
        type="submit"
        disabled={submitting || uploadingImage}
        className="w-full sm:w-auto px-7 py-3.5 bg-[#252522] text-[#F4F0E8] text-sm font-semibold rounded-lg hover:bg-[#76563B] disabled:opacity-50 transition-colors cursor-pointer"
      >
        {submitting ? t.quoteForm.submitting : t.quoteForm.submit}
      </button>
    </form>
  );
};
