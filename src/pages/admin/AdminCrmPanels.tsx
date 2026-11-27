import React, { useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Download, FileText, Plus, Search, Trash2, UserPlus, MessageCircle } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { buildQuotationWhatsAppShareUrl, downloadQuotationPdf, formatInr } from '../../lib/pdfQuotation';
import type {
  Customer,
  Enquiry,
  EnquiryStatus,
  ProjectItem,
  Quotation,
  QuotationStatus,
  SiteSettings,
} from '../../types/furniture';

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Pending',
  'Contacted',
  'Quotation Sent',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled',
];

const QUOTATION_STATUSES: QuotationStatus[] = ['Draft', 'Sent', 'Accepted', 'Expired', 'Cancelled'];

export const OverviewPanel: React.FC<{
  enquiries: Enquiry[];
  customers: Customer[];
  projects: ProjectItem[];
  quotations: Quotation[];
  isCatalogEmpty: boolean;
  onSeedCatalog: () => Promise<void>;
  onNavigateTab: (tab: string) => void;
}> = ({ enquiries, customers, projects, quotations, isCatalogEmpty, onSeedCatalog, onNavigateTab }) => {
  const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
  const confirmedProjects = enquiries.filter((e) => e.status === 'Confirmed' || e.status === 'In Progress').length;
  const completedProjects =
    projects.filter((p) => p.isGenuineCompleted).length +
    enquiries.filter((e) => e.status === 'Completed').length;
  const pendingQuotations = quotations.filter((q) => q.status === 'Draft' || q.status === 'Sent').length;

  const monthlyCounts = useMemo(() => {
    const map = new Map<string, number>();
    enquiries.forEach((e) => {
      const d = new Date(e.createdAt);
      if (!Number.isNaN(d.getTime())) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        map.set(key, (map.get(key) || 0) + 1);
      }
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0])).slice(-6);
  }, [enquiries]);

  const maxMonthly = Math.max(1, ...monthlyCounts.map((m) => m[1]));

  return (
    <div className="space-y-8">
      {isCatalogEmpty && (
        <div className="bg-white border border-[#C5A77D] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#252522]">
              Initialize Default Catalog in Firestore
            </h2>
            <p className="text-xs text-[#252522]/75 mt-1">
              Your Firestore database is freshly provisioned. Sync the 7 services, starting pricing rates, gallery, and concept projects into Firestore so you can edit or customize them directly.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onSeedCatalog()}
            className="px-4 py-2.5 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg hover:bg-[#76563B] transition-colors shrink-0 cursor-pointer"
          >
            Sync Catalog to Database
          </button>
        </div>
      )}

      {/* Real Database KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: 'Total Enquiries', val: enquiries.length },
          { label: 'New Enquiries', val: newEnquiries },
          { label: 'Total Customers', val: customers.length },
          { label: 'Confirmed / Active', val: confirmedProjects },
          { label: 'Completed Projects', val: completedProjects },
          { label: 'Pending Quotations', val: pendingQuotations },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-[#252522]/10 rounded-xl p-5">
            <p className="text-xs text-[#252522]/65 font-medium">{kpi.label}</p>
            <p className="font-display text-3xl font-semibold text-[#252522] tabular-nums mt-1">
              {kpi.val}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Enquiries */}
        <div className="lg:col-span-7 bg-white border border-[#252522]/10 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#252522]/10 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#252522]">Recent Enquiries</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('enquiries')}
              className="text-xs font-semibold text-[#76563B] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          {enquiries.length === 0 ? (
            <p className="p-6 text-sm text-[#252522]/65">
              No customer enquiries yet. Submissions from Get Free Quotation and Contact forms appear here automatically.
            </p>
          ) : (
            <div className="divide-y divide-[#252522]/10">
              {enquiries.slice(0, 6).map((enq) => (
                <div key={enq.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                  <div>
                    <p className="font-semibold text-[#252522]">
                      {enq.name} <span className="font-mono text-xs text-[#76563B]">({enq.enquiryCode})</span>
                    </p>
                    <p className="text-xs text-[#252522]/65">
                      {enq.category} · {enq.city} · {enq.mobile}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#252522] shrink-0">{enq.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Monthly Enquiry Report (Real Data Only) */}
        <div className="lg:col-span-5 bg-white border border-[#252522]/10 rounded-xl p-5">
          <h2 className="font-display text-xl font-semibold text-[#252522] mb-4">
            Monthly Enquiry Report
          </h2>
          {monthlyCounts.length === 0 ? (
            <p className="text-sm text-[#252522]/65">
              Monthly totals will chart here once enquiries are recorded in Firestore.
            </p>
          ) : (
            <div className="space-y-3">
              {monthlyCounts.map(([month, count]) => (
                <div key={month} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-mono text-[#252522]">{month}</span>
                    <span className="font-mono tabular-nums font-semibold text-[#76563B]">{count}</span>
                  </div>
                  <div className="h-2 bg-[#F4F0E8] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#252522] rounded-full"
                      style={{ width: `${Math.round((count / maxMonthly) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const EnquiriesPanel: React.FC<{
  enquiries: Enquiry[];
  onRefresh: () => Promise<void>;
  onCreateQuotationFromEnquiry: (enq: Enquiry) => void;
}> = ({ enquiries, onRefresh, onCreateQuotationFromEnquiry }) => {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      const sOk = statusFilter === 'ALL' || e.status === statusFilter;
      const qOk =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.mobile.includes(q) ||
        e.enquiryCode.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q);
      return sOk && qOk;
    });
  }, [enquiries, statusFilter, search]);

  const handleStatusChange = async (enq: Enquiry, nextStatus: EnquiryStatus) => {
    try {
      await updateDoc(doc(db, 'enquiries', enq.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${enq.id}`);
    }
  };

  const handleSaveNotes = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'enquiries', selected.id), {
        internalNotes: notesDraft.slice(0, 2000),
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
      setSelected(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${selected.id}`);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAsCustomer = async (enq: Enquiry) => {
    const customerId = `cust_${enq.mobile}`;
    try {
      await setDoc(doc(db, 'customers', customerId), {
        name: enq.name.slice(0, 120),
        mobile: enq.mobile,
        email: enq.email || '',
        city: enq.city.slice(0, 100),
        address: enq.address || '',
        notes: `Created from enquiry ${enq.enquiryCode} (${enq.category})`,
        totalEnquiries: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'enquiries', enq.id), {
        customerId,
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `customers/${customerId}`);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'enquiries', id));
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `enquiries/${id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#252522]/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search name, mobile, code, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white border border-[#252522]/15 rounded-lg text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter enquiries by status"
          className="px-3 py-2 bg-white border border-[#252522]/15 rounded-lg text-sm"
        >
          <option value="ALL">All Statuses</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-[#252522]/10 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F4F0E8]/70 border-b border-[#252522]/10 text-xs font-semibold">
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Requirement</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#252522]/10">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#252522]/65">
                  No matching enquiries found.
                </td>
              </tr>
            ) : (
              filtered.map((enq) => (
                <tr key={enq.id} className="hover:bg-[#F4F0E8]/35">
                  <td className="py-3 px-4 font-mono text-xs text-[#76563B]">{enq.enquiryCode}</td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#252522]">{enq.name}</p>
                    <p className="text-xs text-[#252522]/70 font-mono">{enq.mobile} · {enq.city}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#252522]">{enq.category}</p>
                    <p className="text-xs text-[#252522]/65">
                      {[enq.measurements, enq.materialPreference, enq.budget].filter(Boolean).join(' · ') || 'No dimensions specified'}
                    </p>
                    {enq.referenceImageUrl && (
                      <a
                        href={enq.referenceImageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#76563B] hover:underline"
                      >
                        View Reference Image
                      </a>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={enq.status}
                      onChange={(e) => void handleStatusChange(enq, e.target.value as EnquiryStatus)}
                      className="px-2.5 py-1.5 bg-[#F4F0E8]/70 border border-[#252522]/15 rounded text-xs font-medium"
                    >
                      {ENQUIRY_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(enq);
                        setNotesDraft(enq.internalNotes || '');
                      }}
                      className="px-2.5 py-1 text-xs border border-[#252522]/20 rounded hover:bg-[#F4F0E8] cursor-pointer"
                    >
                      Notes
                    </button>
                    <button
                      type="button"
                      title="Save Customer Profile"
                      onClick={() => void handleSaveAsCustomer(enq)}
                      className="p-1.5 text-[#76563B] hover:bg-[#F4F0E8] rounded cursor-pointer inline-flex"
                    >
                      <UserPlus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      title="Create PDF Quotation"
                      onClick={() => onCreateQuotationFromEnquiry(enq)}
                      className="p-1.5 text-[#252522] hover:bg-[#F4F0E8] rounded cursor-pointer inline-flex"
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      title="Delete Enquiry"
                      onClick={() => void handleDelete(enq.id)}
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer inline-flex"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="bg-white border border-[#252522]/20 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-semibold">
              Internal Notes — {selected.name} ({selected.enquiryCode})
            </h3>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-xs text-[#252522]/70 hover:underline cursor-pointer"
            >
              Close
            </button>
          </div>
          {selected.requirements && (
            <p className="text-xs text-[#252522]/75 bg-[#F4F0E8]/60 p-3 rounded">
              Customer Notes: {selected.requirements}
            </p>
          )}
          <textarea
            rows={3}
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            placeholder="Add private contractor notes, site visit observations, etc."
            className="w-full p-3 border border-[#252522]/20 rounded-lg text-sm"
          />
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveNotes()}
            className="px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Notes'}
          </button>
        </div>
      )}
    </div>
  );
};

export const CustomersPanel: React.FC<{
  customers: Customer[];
  enquiries: Enquiry[];
  quotations: Quotation[];
  onRefresh: () => Promise<void>;
}> = ({ customers, enquiries, quotations, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('ALL');
  const [editing, setEditing] = useState<Partial<Customer> | null>(null);
  const [viewingHistory, setViewingHistory] = useState<Customer | null>(null);

  const cities = useMemo(() => {
    const s = new Set<string>();
    customers.forEach((c) => s.add(c.city));
    return ['ALL', ...Array.from(s)];
  }, [customers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      const cOk = cityFilter === 'ALL' || c.city === cityFilter;
      const qOk = !q || c.name.toLowerCase().includes(q) || c.mobile.includes(q) || c.city.toLowerCase().includes(q);
      return cOk && qOk;
    });
  }, [customers, cityFilter, search]);

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name || !editing?.mobile || !editing?.city) return;
    const id = editing.id || `cust_${Date.now().toString(36)}`;
    try {
      if (editing.id) {
        await updateDoc(doc(db, 'customers', id), {
          name: editing.name.slice(0, 120),
          mobile: editing.mobile.slice(0, 15),
          email: (editing.email || '').slice(0, 160),
          city: editing.city.slice(0, 100),
          address: (editing.address || '').slice(0, 400),
          notes: (editing.notes || '').slice(0, 2000),
          totalEnquiries: Number(editing.totalEnquiries || 0),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'customers', id), {
          name: editing.name.slice(0, 120),
          mobile: editing.mobile.slice(0, 15),
          email: (editing.email || '').slice(0, 160),
          city: editing.city.slice(0, 100),
          address: (editing.address || '').slice(0, 400),
          notes: (editing.notes || '').slice(0, 2000),
          totalEnquiries: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setEditing(null);
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `customers/${id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <input
            type="text"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3.5 py-2 bg-white border border-[#252522]/15 rounded-lg text-sm w-64"
          />
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-[#252522]/15 rounded-lg text-sm"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? 'All Cities' : c}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setEditing({ name: '', mobile: '', city: 'Aligarh', email: '', address: '', notes: '' })}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Customer</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSaveCustomer} className="bg-white border border-[#252522]/15 rounded-xl p-6 space-y-4">
          <h3 className="font-display text-xl font-semibold">
            {editing.id ? 'Edit Customer' : 'New Customer Record'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Full Name"
              value={editing.name || ''}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Mobile Number"
              value={editing.mobile || ''}
              onChange={(e) => setEditing({ ...editing, mobile: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <input
              required
              placeholder="City"
              value={editing.city || ''}
              onChange={(e) => setEditing({ ...editing, city: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <input
              placeholder="Email (optional)"
              value={editing.email || ''}
              onChange={(e) => setEditing({ ...editing, email: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
          </div>
          <input
            placeholder="Address"
            value={editing.address || ''}
            onChange={(e) => setEditing({ ...editing, address: e.target.value })}
            className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
          />
          <textarea
            rows={2}
            placeholder="Internal Notes"
            value={editing.notes || ''}
            onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
            className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
          />
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer">
              Save Customer
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-[#252522]/20 text-xs rounded-lg cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#252522]/10 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F4F0E8]/70 border-b border-[#252522]/10 text-xs font-semibold">
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Contact</th>
              <th className="py-3 px-4">City / Address</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#252522]/10">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-[#252522]/65">
                  No customers recorded yet.
                </td>
              </tr>
            ) : (
              filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#F4F0E8]/35">
                  <td className="py-3 px-4 font-semibold text-[#252522]">{c.name}</td>
                  <td className="py-3 px-4 font-mono text-xs">{c.mobile} {c.email ? `· ${c.email}` : ''}</td>
                  <td className="py-3 px-4 text-xs text-[#252522]/75">{c.city} {c.address ? `· ${c.address}` : ''}</td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => setViewingHistory(c)}
                      className="px-2.5 py-1 text-xs border border-[#252522]/20 rounded cursor-pointer"
                    >
                      History
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(c)}
                      className="px-2.5 py-1 text-xs border border-[#252522]/20 rounded cursor-pointer"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {viewingHistory && (
        <div className="bg-white border border-[#252522]/20 rounded-xl p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-xl font-semibold">
              Customer History — {viewingHistory.name} ({viewingHistory.mobile})
            </h3>
            <button type="button" onClick={() => setViewingHistory(null)} className="text-xs underline cursor-pointer">
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div>
              <h4 className="font-semibold mb-2">Linked Enquiries</h4>
              <ul className="space-y-1.5">
                {enquiries
                  .filter((e) => e.mobile === viewingHistory.mobile || e.customerId === viewingHistory.id)
                  .map((e) => (
                    <li key={e.id} className="p-2 bg-[#F4F0E8]/60 rounded">
                      {e.enquiryCode} · {e.category} · {e.status}
                    </li>
                  ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Linked Quotations</h4>
              <ul className="space-y-1.5">
                {quotations
                  .filter((q) => q.customerMobile === viewingHistory.mobile || q.customerId === viewingHistory.id)
                  .map((q) => (
                    <li key={q.id} className="p-2 bg-[#F4F0E8]/60 rounded">
                      {q.quotationNumber} · {formatInr(q.totalAmountInr)} · {q.status}
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const QuotationsPanel: React.FC<{
  quotations: Quotation[];
  settings: SiteSettings;
  draftFromEnquiry: Enquiry | null;
  onClearDraft: () => void;
  onRefresh: () => Promise<void>;
}> = ({ quotations, settings, draftFromEnquiry, onClearDraft, onRefresh }) => {
  const [form, setForm] = useState<Partial<Quotation> | null>(() =>
    draftFromEnquiry
      ? {
          quotationNumber: `QT-${Date.now().toString().slice(-6)}`,
          enquiryId: draftFromEnquiry.id,
          customerName: draftFromEnquiry.name,
          customerMobile: draftFromEnquiry.mobile,
          customerEmail: draftFromEnquiry.email || '',
          customerCity: draftFromEnquiry.city,
          customerAddress: draftFromEnquiry.address || '',
          furnitureDescription: `${draftFromEnquiry.category} (${draftFromEnquiry.requirements || 'Custom build'})`,
          measurements: draftFromEnquiry.measurements || 'As per site visit',
          material: draftFromEnquiry.materialPreference || 'BWP Marine Plywood + Laminate',
          quantity: 10,
          unitLabel: 'running ft',
          rateInr: 350,
          additionalChargesLabel: 'Hardware & Installation',
          additionalChargesInr: 0,
          validityDays: 15,
          termsText:
            '1. Final billing as per actual site measurements.\n2. 50% advance at material procurement, 40% after carcass assembly, 10% on handover.\n3. Hardware and accessories charged as per selected brand.',
          status: 'Draft',
        }
      : null
  );

  React.useEffect(() => {
    if (draftFromEnquiry) {
      setForm({
        quotationNumber: `QT-${Date.now().toString().slice(-6)}`,
        enquiryId: draftFromEnquiry.id,
        customerName: draftFromEnquiry.name,
        customerMobile: draftFromEnquiry.mobile,
        customerEmail: draftFromEnquiry.email || '',
        customerCity: draftFromEnquiry.city,
        customerAddress: draftFromEnquiry.address || '',
        furnitureDescription: `${draftFromEnquiry.category} (${draftFromEnquiry.requirements || 'Custom build'})`,
        measurements: draftFromEnquiry.measurements || 'As per site visit',
        material: draftFromEnquiry.materialPreference || 'BWP Marine Plywood + Laminate',
        quantity: 10,
        unitLabel: 'running ft',
        rateInr: 350,
        additionalChargesLabel: 'Hardware & Installation',
        additionalChargesInr: 0,
        validityDays: 15,
        termsText:
          '1. Final billing as per actual site measurements.\n2. 50% advance at material procurement, 40% after carcass assembly, 10% on handover.\n3. Hardware and accessories charged as per selected brand.',
        status: 'Draft',
      });
    }
  }, [draftFromEnquiry]);

  const computedTotal =
    Number(form?.quantity || 0) * Number(form?.rateInr || 0) + Number(form?.additionalChargesInr || 0);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form?.customerName || !form?.customerMobile || !form?.furnitureDescription) return;
    const id = form.id || `qt_${Date.now().toString(36)}`;
    const payload: Record<string, unknown> = {
      quotationNumber: (form.quotationNumber || `QT-${Date.now().toString().slice(-6)}`).slice(0, 40),
      customerName: form.customerName.slice(0, 120),
      customerMobile: form.customerMobile.slice(0, 15),
      customerEmail: (form.customerEmail || '').slice(0, 160),
      customerCity: (form.customerCity || '').slice(0, 100),
      customerAddress: (form.customerAddress || '').slice(0, 400),
      furnitureDescription: form.furnitureDescription.slice(0, 1000),
      measurements: (form.measurements || 'Site measured').slice(0, 200),
      material: (form.material || 'BWP Plywood').slice(0, 200),
      quantity: Number(form.quantity || 1),
      unitLabel: (form.unitLabel || 'sq ft').slice(0, 60),
      rateInr: Number(form.rateInr || 0),
      additionalChargesLabel: (form.additionalChargesLabel || 'Installation & Fittings').slice(0, 160),
      additionalChargesInr: Number(form.additionalChargesInr || 0),
      totalAmountInr: computedTotal,
      validityDays: Number(form.validityDays || 15),
      termsText: (form.termsText || 'Standard terms apply.').slice(0, 3000),
      status: form.status || 'Draft',
      updatedAt: serverTimestamp(),
    };
    if (form.enquiryId) payload.enquiryId = form.enquiryId;
    if (form.customerId) payload.customerId = form.customerId;

    try {
      if (form.id) {
        await updateDoc(doc(db, 'quotations', id), payload);
      } else {
        await setDoc(doc(db, 'quotations', id), { ...payload, createdAt: serverTimestamp() });
      }
      setForm(null);
      onClearDraft();
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `quotations/${id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="font-display text-2xl font-semibold text-[#252522]">
          PDF Quotation Management
        </h2>
        <button
          type="button"
          onClick={() =>
            setForm({
              quotationNumber: `QT-${Date.now().toString().slice(-6)}`,
              customerName: '',
              customerMobile: '',
              customerCity: 'Aligarh',
              furnitureDescription: '',
              measurements: '',
              material: 'BWP Marine Plywood + Laminate',
              quantity: 10,
              unitLabel: 'running ft',
              rateInr: 350,
              additionalChargesLabel: 'Hardware & Installation',
              additionalChargesInr: 0,
              validityDays: 15,
              termsText:
                '1. Final billing as per actual site measurements.\n2. Material grade and hardware brand confirmed prior to fabrication.\n3. Validity as stated above.',
              status: 'Draft',
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Quotation</span>
        </button>
      </div>

      {form && (
        <form onSubmit={handleSave} className="bg-white border border-[#252522]/15 rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              required
              placeholder="Quotation Number"
              value={form.quotationNumber || ''}
              onChange={(e) => setForm({ ...form, quotationNumber: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm font-mono"
            />
            <input
              required
              placeholder="Customer Name"
              value={form.customerName || ''}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Customer Mobile"
              value={form.customerMobile || ''}
              onChange={(e) => setForm({ ...form, customerMobile: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm font-mono"
            />
            <input
              placeholder="City"
              value={form.customerCity || ''}
              onChange={(e) => setForm({ ...form, customerCity: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <input
              placeholder="Address"
              value={form.customerAddress || ''}
              onChange={(e) => setForm({ ...form, customerAddress: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm sm:col-span-2"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Furniture Description"
              value={form.furnitureDescription || ''}
              onChange={(e) => setForm({ ...form, furnitureDescription: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Measurements"
              value={form.measurements || ''}
              onChange={(e) => setForm({ ...form, measurements: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Material Specification"
              value={form.material || ''}
              onChange={(e) => setForm({ ...form, material: e.target.value })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            />
            <select
              value={form.status || 'Draft'}
              onChange={(e) => setForm({ ...form, status: e.target.value as QuotationStatus })}
              className="px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
            >
              {QUOTATION_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1">Quantity</label>
              <input
                type="number"
                min={1}
                step="0.5"
                value={form.quantity ?? 1}
                onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Unit</label>
              <input
                value={form.unitLabel || ''}
                onChange={(e) => setForm({ ...form, unitLabel: e.target.value })}
                className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Rate (₹)</label>
              <input
                type="number"
                min={0}
                value={form.rateInr ?? 0}
                onChange={(e) => setForm({ ...form, rateInr: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Addl. Charges (₹)</label>
              <input
                type="number"
                min={0}
                value={form.additionalChargesInr ?? 0}
                onChange={(e) => setForm({ ...form, additionalChargesInr: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Validity (Days)</label>
              <input
                type="number"
                min={1}
                value={form.validityDays ?? 15}
                onChange={(e) => setForm({ ...form, validityDays: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm tabular-nums"
              />
            </div>
          </div>

          <textarea
            rows={3}
            placeholder="Terms & Conditions"
            value={form.termsText || ''}
            onChange={(e) => setForm({ ...form, termsText: e.target.value })}
            className="w-full px-3 py-2 border border-[#252522]/15 rounded-lg text-sm"
          />

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="font-mono text-base font-semibold text-[#252522] tabular-nums">
              Total Estimate: {formatInr(computedTotal)}
            </p>
            <div className="flex gap-2">
              <button type="submit" className="px-4 py-2 bg-[#252522] text-[#F4F0E8] text-xs font-semibold rounded-lg cursor-pointer">
                Save Quotation
              </button>
              <button
                type="button"
                onClick={() => {
                  setForm(null);
                  onClearDraft();
                }}
                className="px-4 py-2 border border-[#252522]/20 text-xs rounded-lg cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#252522]/10 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F4F0E8]/70 border-b border-[#252522]/10 text-xs font-semibold">
              <th className="py-3 px-4">Quote No</th>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Specification</th>
              <th className="py-3 px-4 text-right">Total (INR)</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#252522]/10">
            {quotations.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#252522]/65">
                  No quotations created yet.
                </td>
              </tr>
            ) : (
              quotations.map((q) => (
                <tr key={q.id} className="hover:bg-[#F4F0E8]/35">
                  <td className="py-3 px-4 font-mono text-xs text-[#76563B]">{q.quotationNumber}</td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#252522]">{q.customerName}</p>
                    <p className="text-xs font-mono text-[#252522]/70">{q.customerMobile}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#252522]/80">
                    {q.furnitureDescription} ({q.quantity} {q.unitLabel})
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                    {formatInr(q.totalAmountInr)}
                  </td>
                  <td className="py-3 px-4 text-xs">{q.status}</td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => downloadQuotationPdf(q, settings)}
                      title="Download PDF Quotation"
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs bg-[#252522] text-[#F4F0E8] rounded cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                    <a
                      href={buildQuotationWhatsAppShareUrl(q, settings)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Share via WhatsApp"
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-[#252522]/20 rounded hover:bg-[#F4F0E8]"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#76563B]" />
                      <span>Share</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setForm(q)}
                      className="px-2.5 py-1 text-xs border border-[#252522]/20 rounded cursor-pointer"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
