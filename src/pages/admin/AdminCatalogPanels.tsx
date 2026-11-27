import React, { useState } from 'react';
import { deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { Plus, Trash2, Upload } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { formatInr } from '../../lib/pdfQuotation';
import { GENERATED_IMAGES } from '../../data/defaultCatalog';
import type {
  GalleryItem,
  PricingRate,
  ProjectItem,
  ReviewItem,
  ServiceItem,
} from '../../types/furniture';

async function uploadAdminImage(file: File, idToken: string | null): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });

  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
    },
    body: JSON.stringify({
      filename: file.name,
      mimeType: file.type,
      dataUrl,
    }),
  });
  const json = (await res.json()) as { url?: string; error?: string };
  if (!res.ok || !json.url) throw new Error(json.error || 'Image upload failed');
  return json.url;
}

export const ServicesAdminPanel: React.FC<{
  services: ServiceItem[];
  onRefresh: () => Promise<void>;
}> = ({ services, onRefresh }) => {
  const [editing, setEditing] = useState<Partial<ServiceItem> | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.slug || !editing?.titleEn || !editing?.titleHi) return;
    const id = editing.id || editing.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const payload = {
      slug: editing.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      titleEn: editing.titleEn.slice(0, 120),
      titleHi: editing.titleHi.slice(0, 160),
      shortDescEn: (editing.shortDescEn || editing.titleEn + ' contracting service in Aligarh.').slice(0, 300),
      shortDescHi: (editing.shortDescHi || editing.titleHi + ' सेवा अलीगढ़ में।').slice(0, 400),
      descriptionEn: (editing.descriptionEn || 'Custom furniture contracting service built to site measurements in Aligarh.').slice(0, 4000),
      descriptionHi: (editing.descriptionHi || 'अलीगढ़ में साइट माप के अनुसार निर्मित कस्टम फर्नीचर सेवा।').slice(0, 5000),
      imageUrl: (editing.imageUrl || GENERATED_IMAGES.craftsmanship).slice(0, 500),
      featuresEn: editing.featuresEn || ['Custom Site Measurement', 'Quality Plywood & Hardware'],
      featuresHi: editing.featuresHi || ['साइट माप सेवा', 'उत्तम प्लाईवुड और हार्डवेयर'],
      designOptionsEn: editing.designOptionsEn || ['Standard Custom Layout'],
      designOptionsHi: editing.designOptionsHi || ['कस्टम लेआउट'],
      materialsEn: editing.materialsEn || ['BWP Plywood', 'Laminate / Veneer'],
      materialsHi: editing.materialsHi || ['BWP प्लाईवुड', 'लैमिनेट / विनियर'],
      startingRateTextEn: (editing.startingRateTextEn || '').slice(0, 160),
      startingRateTextHi: (editing.startingRateTextHi || '').slice(0, 200),
      seoTitle: (editing.seoTitle || `${editing.titleEn} in Aligarh | Furniture Vibe`).slice(0, 120),
      seoDescription: (editing.seoDescription || editing.shortDescEn || '').slice(0, 220),
      sortOrder: Number(editing.sortOrder ?? 10),
      featured: Boolean(editing.featured),
      published: editing.published !== false,
      updatedAt: serverTimestamp(),
    };

    try {
      if (editing.id) {
        await updateDoc(doc(db, 'services', id), payload);
      } else {
        await setDoc(doc(db, 'services', id), { ...payload, createdAt: serverTimestamp() });
      }
      setEditing(null);
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `services/${id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="font-display text-2xl font-semibold">Services Management</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              slug: '',
              titleEn: '',
              titleHi: '',
              shortDescEn: '',
              shortDescHi: '',
              descriptionEn: '',
              descriptionHi: '',
              imageUrl: GENERATED_IMAGES.craftsmanship,
              featured: false,
              published: true,
              sortOrder: services.length + 1,
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-[#252522]/15 rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              required
              placeholder="Slug (e.g., modular-kitchen)"
              value={editing.slug || ''}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm font-mono"
            />
            <input
              required
              placeholder="Title (English)"
              value={editing.titleEn || ''}
              onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Title (Hindi)"
              value={editing.titleHi || ''}
              onChange={(e) => setEditing({ ...editing, titleHi: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Short Summary (English)"
              value={editing.shortDescEn || ''}
              onChange={(e) => setEditing({ ...editing, shortDescEn: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Short Summary (Hindi)"
              value={editing.shortDescHi || ''}
              onChange={(e) => setEditing({ ...editing, shortDescHi: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <textarea
              required
              rows={3}
              placeholder="Full Description (English, min 20 chars)"
              value={editing.descriptionEn || ''}
              onChange={(e) => setEditing({ ...editing, descriptionEn: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Full Description (Hindi, min 20 chars)"
              value={editing.descriptionHi || ''}
              onChange={(e) => setEditing({ ...editing, descriptionHi: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              placeholder="Starting Rate Text (EN)"
              value={editing.startingRateTextEn || ''}
              onChange={(e) => setEditing({ ...editing, startingRateTextEn: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <input
              placeholder="Image URL"
              value={editing.imageUrl || ''}
              onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <div className="flex items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={editing.published !== false}
                  onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                />
                Published
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={Boolean(editing.featured)}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                />
                Featured
              </label>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer">
              Save Service
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-[#252522]/20 text-xs rounded-lg cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#252522]/10 rounded-xl divide-y divide-[#252522]/10">
        {services.map((svc) => (
          <div key={svc.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm text-[#252522]">
                {svc.titleEn} / {svc.titleHi}
              </p>
              <p className="text-xs text-[#252522]/65 font-mono">
                /services/{svc.slug} · {svc.published ? 'Published' : 'Draft'}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(svc)}
                className="px-3 py-1 text-xs border border-[#252522]/20 rounded cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteDoc(doc(db, 'services', svc.id));
                  await onRefresh();
                }}
                className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const GalleryAdminPanel: React.FC<{
  gallery: GalleryItem[];
  getIdToken: () => Promise<string | null>;
  onRefresh: () => Promise<void>;
}> = ({ gallery, getIdToken, onRefresh }) => {
  const [form, setForm] = useState<Partial<GalleryItem> | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const token = await getIdToken();
      const url = await uploadAdminImage(file, token);
      setForm((prev) => ({ ...(prev || {}), imageUrl: url }));
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form?.titleEn || !form?.titleHi || !form?.category || !form?.imageUrl) return;
    const id = form.id || `gal_${Date.now().toString(36)}`;
    const payload = {
      titleEn: form.titleEn.slice(0, 140),
      titleHi: form.titleHi.slice(0, 180),
      category: form.category.slice(0, 80),
      imageUrl: form.imageUrl.slice(0, 500),
      altTextEn: (form.altTextEn || form.titleEn).slice(0, 240),
      altTextHi: (form.altTextHi || form.titleHi).slice(0, 280),
      captionEn: (form.captionEn || '').slice(0, 500),
      captionHi: (form.captionHi || '').slice(0, 600),
      published: form.published !== false,
      sortOrder: Number(form.sortOrder ?? gallery.length + 1),
      updatedAt: serverTimestamp(),
    };
    try {
      if (form.id) {
        await updateDoc(doc(db, 'gallery', id), payload);
      } else {
        await setDoc(doc(db, 'gallery', id), { ...payload, createdAt: serverTimestamp() });
      }
      setForm(null);
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `gallery/${id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="font-display text-2xl font-semibold">Gallery Management</h2>
        <button
          type="button"
          onClick={() =>
            setForm({
              titleEn: '',
              titleHi: '',
              category: 'Modular Kitchen',
              imageUrl: '',
              altTextEn: '',
              published: true,
              sortOrder: gallery.length + 1,
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Gallery Photo</span>
        </button>
      </div>

      {form && (
        <form onSubmit={handleSave} className="bg-white border border-[#252522]/15 rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              required
              placeholder="Title (EN)"
              value={form.titleEn || ''}
              onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Title (HI)"
              value={form.titleHi || ''}
              onChange={(e) => setForm({ ...form, titleHi: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Category"
              value={form.category || ''}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#F4F0E8] border border-[#252522]/20 rounded-lg text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4 text-[#76563B]" />
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUpload} className="sr-only" />
            </label>
            <input
              required
              placeholder="Or enter Image URL"
              value={form.imageUrl || ''}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="flex-1 px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
          </div>
          <input
            required
            placeholder="SEO Image Alt Text (EN)"
            value={form.altTextEn || ''}
            onChange={(e) => setForm({ ...form, altTextEn: e.target.value })}
            className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
          />
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer">
              Save Photo
            </button>
            <button type="button" onClick={() => setForm(null)} className="px-4 py-2 border border-[#252522]/20 text-xs rounded-lg cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {gallery.map((item) => (
          <div key={item.id} className="bg-white border border-[#252522]/10 rounded-xl overflow-hidden">
            <img src={item.imageUrl} alt={item.altTextEn} className="w-full h-40 object-cover" />
            <div className="p-4 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs text-[#76563B]">{item.category}</p>
                <p className="text-sm font-semibold text-[#252522]">{item.titleEn}</p>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setForm(item)}
                  className="px-2.5 py-1 text-xs border border-[#252522]/20 rounded cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteDoc(doc(db, 'gallery', item.id));
                    await onRefresh();
                  }}
                  className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ProjectsAdminPanel: React.FC<{
  projects: ProjectItem[];
  getIdToken: () => Promise<string | null>;
  onRefresh: () => Promise<void>;
}> = ({ projects, getIdToken, onRefresh }) => {
  const [form, setForm] = useState<Partial<ProjectItem> | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>, field: 'coverImageUrl' | 'beforeImageUrl' | 'afterImageUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const token = await getIdToken();
    const url = await uploadAdminImage(file, token);
    setForm((prev) => ({ ...(prev || {}), [field]: url }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form?.slug || !form?.titleEn || !form?.titleHi || !form?.coverImageUrl) return;
    const id = form.id || form.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const payload = {
      slug: form.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      titleEn: form.titleEn.slice(0, 160),
      titleHi: form.titleHi.slice(0, 200),
      category: (form.category || 'Modular Kitchen').slice(0, 80),
      location: (form.location || 'Aligarh, Uttar Pradesh').slice(0, 120),
      summaryEn: (form.summaryEn || form.titleEn).slice(0, 400),
      summaryHi: (form.summaryHi || form.titleHi).slice(0, 500),
      descriptionEn: (form.descriptionEn || form.summaryEn || form.titleEn).slice(0, 4000),
      descriptionHi: (form.descriptionHi || form.summaryHi || form.titleHi).slice(0, 5000),
      materialsUsed: (form.materialsUsed || '').slice(0, 300),
      dimensions: (form.dimensions || '').slice(0, 160),
      durationText: (form.durationText || '').slice(0, 100),
      coverImageUrl: form.coverImageUrl.slice(0, 500),
      beforeImageUrl: (form.beforeImageUrl || '').slice(0, 500),
      afterImageUrl: (form.afterImageUrl || '').slice(0, 500),
      isGenuineCompleted: Boolean(form.isGenuineCompleted),
      featured: Boolean(form.featured),
      published: form.published !== false,
      updatedAt: serverTimestamp(),
    };
    try {
      if (form.id) {
        await updateDoc(doc(db, 'projects', id), payload);
      } else {
        await setDoc(doc(db, 'projects', id), { ...payload, createdAt: serverTimestamp() });
      }
      setForm(null);
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `projects/${id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="font-display text-2xl font-semibold">Project Portfolio Management</h2>
        <button
          type="button"
          onClick={() =>
            setForm({
              slug: '',
              titleEn: '',
              titleHi: '',
              category: 'Modular Kitchen',
              location: 'Aligarh, Uttar Pradesh',
              summaryEn: '',
              summaryHi: '',
              descriptionEn: '',
              descriptionHi: '',
              coverImageUrl: GENERATED_IMAGES.kitchen,
              isGenuineCompleted: true,
              featured: true,
              published: true,
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {form && (
        <form onSubmit={handleSave} className="bg-white border border-[#252522]/15 rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input required placeholder="URL Slug" value={form.slug || ''} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm font-mono" />
            <input required placeholder="Project Title (EN)" value={form.titleEn || ''} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <input required placeholder="Project Title (HI)" value={form.titleHi || ''} onChange={(e) => setForm({ ...form, titleHi: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <input required placeholder="Category" value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <input required placeholder="Location" value={form.location || ''} onChange={(e) => setForm({ ...form, location: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <input placeholder="Dimensions" value={form.dimensions || ''} onChange={(e) => setForm({ ...form, dimensions: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <textarea required rows={2} placeholder="Summary (EN)" value={form.summaryEn || ''} onChange={(e) => setForm({ ...form, summaryEn: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <textarea required rows={2} placeholder="Summary (HI)" value={form.summaryHi || ''} onChange={(e) => setForm({ ...form, summaryHi: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <textarea required rows={3} placeholder="Description (EN)" value={form.descriptionEn || ''} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <textarea required rows={3} placeholder="Description (HI)" value={form.descriptionHi || ''} onChange={(e) => setForm({ ...form, descriptionHi: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold mb-1">Cover Image</label>
              <input type="file" accept="image/*" onChange={(e) => void handleFile(e, 'coverImageUrl')} className="mb-1 block w-full" />
              <input placeholder="Cover URL" value={form.coverImageUrl || ''} onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })} className="w-full px-2.5 py-1.5 border border-[#252522]/15 rounded" />
            </div>
            <div>
              <label className="block font-semibold mb-1">Before Image (Optional)</label>
              <input type="file" accept="image/*" onChange={(e) => void handleFile(e, 'beforeImageUrl')} className="mb-1 block w-full" />
              <input placeholder="Before URL" value={form.beforeImageUrl || ''} onChange={(e) => setForm({ ...form, beforeImageUrl: e.target.value })} className="w-full px-2.5 py-1.5 border border-[#252522]/15 rounded" />
            </div>
            <div>
              <label className="block font-semibold mb-1">After Image (Optional)</label>
              <input type="file" accept="image/*" onChange={(e) => void handleFile(e, 'afterImageUrl')} className="mb-1 block w-full" />
              <input placeholder="After URL" value={form.afterImageUrl || ''} onChange={(e) => setForm({ ...form, afterImageUrl: e.target.value })} className="w-full px-2.5 py-1.5 border border-[#252522]/15 rounded" />
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs">
            <label className="inline-flex items-center gap-1.5 font-medium">
              <input type="checkbox" checked={Boolean(form.isGenuineCompleted)} onChange={(e) => setForm({ ...form, isGenuineCompleted: e.target.checked })} />
              Genuine Completed Client Project (uncheck if Studio Concept)
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={form.published !== false} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
              Published
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={Boolean(form.featured)} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
              Featured on Home
            </label>
          </div>

          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer">
              Save Project
            </button>
            <button type="button" onClick={() => setForm(null)} className="px-4 py-2 border border-[#252522]/20 text-xs rounded-lg cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#252522]/10 rounded-xl divide-y divide-[#252522]/10">
        {projects.map((p) => (
          <div key={p.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm text-[#252522]">
                {p.titleEn} ·{' '}
                <span className="text-xs font-normal text-[#76563B]">
                  {p.isGenuineCompleted ? 'Genuine Completed' : 'Studio Concept'}
                </span>
              </p>
              <p className="text-xs text-[#252522]/65">{p.category} · {p.location}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setForm(p)} className="px-3 py-1 text-xs border border-[#252522]/20 rounded cursor-pointer">
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteDoc(doc(db, 'projects', p.id));
                  await onRefresh();
                }}
                className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PricingAdminPanel: React.FC<{
  pricing: PricingRate[];
  onRefresh: () => Promise<void>;
}> = ({ pricing, onRefresh }) => {
  const [form, setForm] = useState<Partial<PricingRate> | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form?.categoryKey || !form?.nameEn || !form?.nameHi) return;
    const id = form.id || `rate_${form.categoryKey.toLowerCase().replace(/[^a-z0-9_-]/g, '-')}`;
    try {
      await setDoc(doc(db, 'pricing', id), {
        categoryKey: form.categoryKey.toLowerCase().replace(/[^a-z0-9_-]/g, '-'),
        nameEn: form.nameEn.slice(0, 120),
        nameHi: form.nameHi.slice(0, 160),
        unitEn: (form.unitEn || 'sq ft').slice(0, 60),
        unitHi: (form.unitHi || 'वर्ग फीट').slice(0, 80),
        rateInr: Number(form.rateInr || 0),
        additionalChargeLabelEn: (form.additionalChargeLabelEn || '').slice(0, 120),
        additionalChargeLabelHi: (form.additionalChargeLabelHi || '').slice(0, 160),
        additionalChargeInr: Number(form.additionalChargeInr || 0),
        notesEn: (form.notesEn || '').slice(0, 400),
        notesHi: (form.notesHi || '').slice(0, 500),
        active: form.active !== false,
        sortOrder: Number(form.sortOrder ?? pricing.length + 1),
        updatedAt: serverTimestamp(),
      });
      setForm(null);
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `pricing/${id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="font-display text-2xl font-semibold">Editable Pricing & Calculator Rates</h2>
        <button
          type="button"
          onClick={() =>
            setForm({
              categoryKey: '',
              nameEn: '',
              nameHi: '',
              unitEn: 'sq ft',
              unitHi: 'वर्ग फीट',
              rateInr: 250,
              additionalChargeInr: 0,
              active: true,
              sortOrder: pricing.length + 1,
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Rate</span>
        </button>
      </div>

      {form && (
        <form onSubmit={handleSave} className="bg-white border border-[#252522]/15 rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input required placeholder="Key (e.g., modular-kitchen)" value={form.categoryKey || ''} onChange={(e) => setForm({ ...form, categoryKey: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm font-mono" />
            <input required placeholder="Name (EN)" value={form.nameEn || ''} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <input required placeholder="Name (HI)" value={form.nameHi || ''} onChange={(e) => setForm({ ...form, nameHi: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <input required placeholder="Unit (EN, e.g. running ft)" value={form.unitEn || ''} onChange={(e) => setForm({ ...form, unitEn: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <input required placeholder="Unit (HI)" value={form.unitHi || ''} onChange={(e) => setForm({ ...form, unitHi: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <input required type="number" min={0} placeholder="Rate (INR)" value={form.rateInr ?? 0} onChange={(e) => setForm({ ...form, rateInr: Number(e.target.value) })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm tabular-nums" />
            <input placeholder="Addl. Charge Label (EN)" value={form.additionalChargeLabelEn || ''} onChange={(e) => setForm({ ...form, additionalChargeLabelEn: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <input type="number" min={0} placeholder="Addl. Charge (INR)" value={form.additionalChargeInr ?? 0} onChange={(e) => setForm({ ...form, additionalChargeInr: Number(e.target.value) })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm tabular-nums" />
            <label className="inline-flex items-center gap-2 text-xs">
              <input type="checkbox" checked={form.active !== false} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
              Active in Public Calculator
            </label>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer">
              Save Rate
            </button>
            <button type="button" onClick={() => setForm(null)} className="px-4 py-2 border border-[#252522]/20 text-xs rounded-lg cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#252522]/10 rounded-xl divide-y divide-[#252522]/10">
        {pricing.map((rate) => (
          <div key={rate.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm text-[#252522]">
                {rate.nameEn} · <span className="font-mono text-[#76563B]">{formatInr(rate.rateInr)} / {rate.unitEn}</span>
              </p>
              <p className="text-xs text-[#252522]/65">
                Additional charge: {formatInr(rate.additionalChargeInr)} · {rate.active ? 'Active' : 'Hidden'}
              </p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setForm(rate)} className="px-3 py-1 text-xs border border-[#252522]/20 rounded cursor-pointer">
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteDoc(doc(db, 'pricing', rate.id));
                  await onRefresh();
                }}
                className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ReviewsAdminPanel: React.FC<{
  reviews: ReviewItem[];
  onRefresh: () => Promise<void>;
}> = ({ reviews, onRefresh }) => {
  const [form, setForm] = useState<Partial<ReviewItem> | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form?.customerName || !form?.commentEn || !form?.city || !form?.projectType) return;
    const id = form.id || `rev_${Date.now().toString(36)}`;
    try {
      if (form.id) {
        await updateDoc(doc(db, 'reviews', id), {
          customerName: form.customerName.slice(0, 120),
          city: form.city.slice(0, 100),
          projectType: form.projectType.slice(0, 100),
          rating: Number(form.rating || 5),
          commentEn: form.commentEn.slice(0, 1200),
          commentHi: (form.commentHi || '').slice(0, 1500),
          isGenuine: Boolean(form.isGenuine),
          approved: Boolean(form.approved),
        });
      } else {
        await setDoc(doc(db, 'reviews', id), {
          customerName: form.customerName.slice(0, 120),
          city: form.city.slice(0, 100),
          projectType: form.projectType.slice(0, 100),
          rating: Number(form.rating || 5),
          commentEn: form.commentEn.slice(0, 1200),
          commentHi: (form.commentHi || '').slice(0, 1500),
          isGenuine: Boolean(form.isGenuine),
          approved: Boolean(form.approved),
          createdAt: serverTimestamp(),
        });
      }
      setForm(null);
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `reviews/${id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display text-2xl font-semibold">Genuine Reviews Management</h2>
          <p className="text-xs text-[#252522]/65">Only reviews marked both Genuine and Approved appear on the public website.</p>
        </div>
        <button
          type="button"
          onClick={() =>
            setForm({
              customerName: '',
              city: 'Aligarh',
              projectType: 'Modular Kitchen',
              rating: 5,
              commentEn: '',
              isGenuine: true,
              approved: false,
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Verified Review</span>
        </button>
      </div>

      {form && (
        <form onSubmit={handleSave} className="bg-white border border-[#252522]/15 rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <input required placeholder="Customer Name" value={form.customerName || ''} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <input required placeholder="City" value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <input required placeholder="Project Type" value={form.projectType || ''} onChange={(e) => setForm({ ...form, projectType: e.target.value })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
            <input required type="number" min={1} max={5} placeholder="Rating (1-5)" value={form.rating ?? 5} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
          </div>
          <textarea required rows={3} placeholder="Verified Customer Comment (EN)" value={form.commentEn || ''} onChange={(e) => setForm({ ...form, commentEn: e.target.value })} className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
          <textarea rows={2} placeholder="Hindi Translation (Optional)" value={form.commentHi || ''} onChange={(e) => setForm({ ...form, commentHi: e.target.value })} className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm" />
          <div className="flex gap-5 text-xs">
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={Boolean(form.isGenuine)} onChange={(e) => setForm({ ...form, isGenuine: e.target.checked })} />
              Verified Genuine Client
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={Boolean(form.approved)} onChange={(e) => setForm({ ...form, approved: e.target.checked })} />
              Approved for Public Display
            </label>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer">Save Review</button>
            <button type="button" onClick={() => setForm(null)} className="px-4 py-2 border border-[#252522]/20 text-xs rounded-lg cursor-pointer">Cancel</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#252522]/10 rounded-xl divide-y divide-[#252522]/10">
        {reviews.length === 0 ? (
          <p className="p-6 text-sm text-[#252522]/65">No verified customer reviews added yet.</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#252522]">
                  {r.customerName} · {r.city} · {r.rating}/5
                </p>
                <p className="text-xs text-[#252522]/75 mt-1">{r.commentEn}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button type="button" onClick={() => setForm(r)} className="px-3 py-1 text-xs border border-[#252522]/20 rounded cursor-pointer">Edit</button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteDoc(doc(db, 'reviews', r.id));
                    await onRefresh();
                  }}
                  className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
