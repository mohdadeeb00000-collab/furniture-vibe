/**
 * Security Rules Specification Verification Tests for Furniture Vibe
 * Covers the "Dirty Dozen" adversarial payloads defined in security_spec.md.
 * Run against Firebase Firestore Emulator when @firebase/rules-unit-testing is configured.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED' | 'ALLOW';
  payload?: Record<string, unknown>;
  authContext: {
    uid: string | null;
    email?: string;
    email_verified?: boolean;
  };
}

export const DIRTY_DOZEN_TEST_CASES: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unverified Admin Email Spoof',
    collection: 'customers/c1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    authContext: { uid: 'spoof-uid', email: 'mohdadeeb00000@gmail.com', email_verified: false },
  },
  {
    id: 2,
    name: 'Non-Admin Customer List Scrape',
    collection: 'customers',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    authContext: { uid: 'user-1', email: 'visitor@example.com', email_verified: true },
  },
  {
    id: 3,
    name: 'Anonymous Enquiry Read',
    collection: 'enquiries/enq1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    authContext: { uid: null },
  },
  {
    id: 4,
    name: 'Enquiry Status Hijack on Create',
    collection: 'enquiries/enq2',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    authContext: { uid: null },
    payload: {
      enquiryCode: 'FV-1002',
      name: 'Test User',
      mobile: '9876543210',
      city: 'Aligarh',
      category: 'Modular Kitchen',
      status: 'Confirmed',
    },
  },
  {
    id: 5,
    name: 'Shadow Ghost Field Injection',
    collection: 'enquiries/enq3',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    authContext: { uid: null },
    payload: {
      enquiryCode: 'FV-1003',
      name: 'Test User',
      mobile: '9876543210',
      city: 'Aligarh',
      category: 'Modular Kitchen',
      status: 'New',
      isAdminApproved: true,
    },
  },
  {
    id: 6,
    name: 'Client-Spoofed Timestamp',
    collection: 'enquiries/enq4',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    authContext: { uid: null },
    payload: {
      enquiryCode: 'FV-1004',
      name: 'Test User',
      mobile: '9876543210',
      city: 'Aligarh',
      category: 'Modular Kitchen',
      status: 'New',
      createdAt: '2020-01-01T00:00:00Z',
    },
  },
  {
    id: 7,
    name: 'ID Poisoning Attack',
    collection: 'enquiries/' + 'a'.repeat(200),
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    authContext: { uid: null },
  },
  {
    id: 8,
    name: '1MB String Exhaustion',
    collection: 'enquiries/enq5',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    authContext: { uid: null },
    payload: {
      enquiryCode: 'FV-1005',
      name: 'Test User',
      mobile: '9876543210',
      city: 'Aligarh',
      category: 'Modular Kitchen',
      status: 'New',
      requirements: 'x'.repeat(20000),
    },
  },
  {
    id: 9,
    name: 'Self-Assigned Admin Escalation',
    collection: 'admins/attacker-uid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    authContext: { uid: 'attacker-uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      uid: 'attacker-uid',
      email: 'attacker@example.com',
      name: 'Attacker',
      role: 'super_admin',
    },
  },
  {
    id: 10,
    name: 'Unpublished Project Leak',
    collection: 'projects/draft1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    authContext: { uid: null },
  },
  {
    id: 11,
    name: 'Fake Review Injection',
    collection: 'reviews/rev1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    authContext: { uid: 'user-2', email: 'visitor@example.com', email_verified: true },
    payload: {
      customerName: 'Fake Reviewer',
      city: 'Aligarh',
      projectType: 'Wardrobe',
      rating: 5,
      commentEn: 'Amazing work',
      isGenuine: true,
      approved: true,
    },
  },
  {
    id: 12,
    name: 'Private Settings Read',
    collection: 'settings/private',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    authContext: { uid: null },
  },
];
