import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as jose from 'jose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId?: string;
}

let firebaseConfig: FirebaseAppletConfig = { projectId: '' };
try {
  const rawCfg = fs.readFileSync(path.resolve(ROOT_DIR, 'firebase-applet-config.json'), 'utf8');
  firebaseConfig = JSON.parse(rawCfg) as FirebaseAppletConfig;
} catch {
  // Fallback if config is absent
}

const PRIMARY_ADMIN_EMAIL = 'mohdadeeb00000@gmail.com';
const FIREBASE_JWKS = jose.createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

// Runtime SEO sync cache (hydrated from Firestore public REST + Admin /api/seo/sync)
interface RuntimeSeoState {
  gscMetaVerification: string;
  gscHtmlFilename: string;
  canonicalBaseUrl: string;
  businessName: string;
  detailsVerified: boolean;
  phone: string;
  address: string;
}

const runtimeSeo: RuntimeSeoState = {
  gscMetaVerification: process.env.GOOGLE_SITE_VERIFICATION_META || '',
  gscHtmlFilename: process.env.GOOGLE_SITE_VERIFICATION_FILE || '',
  canonicalBaseUrl: process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL' ? process.env.APP_URL : '',
  businessName: 'Furniture Vibe',
  detailsVerified: false,
  phone: '',
  address: '',
};

interface PublicRouteMeta {
  enPath: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  h1En: string;
  h1Hi: string;
}

const STATIC_PUBLIC_ROUTES: PublicRouteMeta[] = [
  {
    enPath: '/',
    titleEn: 'Furniture Vibe – Custom Furniture Contractor in Aligarh',
    titleHi: 'Furniture Vibe – अलीगढ़ में कस्टम फर्नीचर कॉन्ट्रैक्टर',
    descEn: 'Design, Craft & Quality. Bespoke modular kitchens, wardrobes, office furniture, and custom woodwork contractor in Aligarh, Uttar Pradesh.',
    descHi: 'अलीगढ़, उत्तर प्रदेश में मॉड्यूलर किचन, वॉर्डरोब, ऑफिस और कस्टम फर्नीचर कॉन्ट्रैक्टर।',
    h1En: 'Architectural Woodwork Built to Last Generations.',
    h1Hi: 'पीढ़ियों तक चलने वाला बेहतरीन आर्किटेक्चरल वुडवर्क।',
  },
  {
    enPath: '/about',
    titleEn: 'About Furniture Vibe | Aligarh Furniture Contractor',
    titleHi: 'हमारे बारे में | Furniture Vibe अलीगढ़',
    descEn: 'Learn about Furniture Vibe, a dedicated furniture contractor serving Aligarh, Uttar Pradesh with custom modular kitchens, wardrobes, and woodwork.',
    descHi: 'Furniture Vibe अलीगढ़ में कस्टम फर्नीचर, मॉड्यूलर किचन और वॉर्डरोब कॉन्ट्रैक्टिंग की विश्वसनीय सेवा है।',
    h1En: 'Honest Carpentry & Custom Woodwork in Aligarh',
    h1Hi: 'अलीगढ़ के घरों और व्यवसायों के लिए ईमानदार कारीगरी',
  },
  {
    enPath: '/services',
    titleEn: 'Furniture Contracting Services in Aligarh | Furniture Vibe',
    titleHi: 'हमारी फर्नीचर सेवाएं | Furniture Vibe अलीगढ़',
    descEn: 'Explore Furniture Vibe services in Aligarh: Modular Kitchens, Wardrobes & Almirahs, Office Furniture, Bedroom Suites, TV Units, Custom Woodwork, and Drawers.',
    descHi: 'मॉड्यूलर किचन, वॉर्डरोब, ऑफिस फर्नीचर, बेडरूम, टीवी यूनिट, कस्टम फर्नीचर और ड्रॉअर कैबिनेट सेवाएं।',
    h1En: 'Core Contracting Services',
    h1Hi: 'हमारी मुख्य सेवाएं',
  },
  {
    enPath: '/services/modular-kitchen',
    titleEn: 'Modular Kitchen Contractor in Aligarh | Furniture Vibe',
    titleHi: 'मॉड्यूलर किचन कॉन्ट्रैक्टर अलीगढ़ | Furniture Vibe',
    descEn: 'Custom modular kitchen contractor in Aligarh, Uttar Pradesh. BWP plywood, soft-close drawers, and tailored layouts by Furniture Vibe.',
    descHi: 'अलीगढ़ में BWP प्लाईवुड और सॉफ्ट-क्लोज हार्डवेयर के साथ कस्टम मॉड्यूलर किचन निर्माण।',
    h1En: 'Modular Kitchen',
    h1Hi: 'मॉड्यूलर किचन',
  },
  {
    enPath: '/services/wardrobe-almirah',
    titleEn: 'Wardrobe & Almirah Design in Aligarh | Furniture Vibe',
    titleHi: 'वॉर्डरोब और अलमारी डिज़ाइन अलीगढ़ | Furniture Vibe',
    descEn: 'Bespoke wooden almirah and sliding wardrobe contractors in Aligarh. Custom internal storage, fluted panels, and durable woodwork.',
    descHi: 'अलीगढ़ में फ्लोर-टू-सीलिंग स्लाइडिंग और हिंग्ड अलमारी निर्माण।',
    h1En: 'Wardrobe & Almirah',
    h1Hi: 'वॉर्डरोब और अलमारी',
  },
  {
    enPath: '/services/office-furniture',
    titleEn: 'Office Furniture Contractor in Aligarh | Furniture Vibe',
    titleHi: 'ऑफिस फर्नीचर कॉन्ट्रैक्टर अलीगढ़ | Furniture Vibe',
    descEn: 'Custom office desks, workstations, conference tables, and commercial woodwork in Aligarh by Furniture Vibe.',
    descHi: 'अलीगढ़ में कस्टम ऑफिस डेस्क, वर्कस्टेशन और कॉन्फ्रेंस टेबल निर्माण।',
    h1En: 'Office Furniture',
    h1Hi: 'ऑफिस फर्नीचर',
  },
  {
    enPath: '/services/bedroom-furniture',
    titleEn: 'Bedroom Furniture & Hydraulic Beds in Aligarh | Furniture Vibe',
    titleHi: 'बेडरूम फर्नीचर और हाइड्रोलिक बेड अलीगढ़ | Furniture Vibe',
    descEn: 'Custom wooden beds, hydraulic storage beds, headboards, and dressers crafted in Aligarh by Furniture Vibe.',
    descHi: 'अलीगढ़ में कस्टम हाइड्रोलिक स्टोरेज बेड, हेडबोर्ड और ड्रेसर निर्माण।',
    h1En: 'Bedroom Furniture',
    h1Hi: 'बेडरूम फर्नीचर',
  },
  {
    enPath: '/services/tv-units',
    titleEn: 'Custom TV Units & Media Walls in Aligarh | Furniture Vibe',
    titleHi: 'कस्टम टीवी यूनिट और वॉल पैनलिंग अलीगढ़ | Furniture Vibe',
    descEn: 'Modern floating TV units, fluted wood media walls, and living room paneling in Aligarh by Furniture Vibe.',
    descHi: 'अलीगढ़ में फ्लूटेड वुड पैनलिंग और फ्लोटिंग टीवी यूनिट निर्माण।',
    h1En: 'TV Units',
    h1Hi: 'टीवी यूनिट',
  },
  {
    enPath: '/services/custom-furniture',
    titleEn: 'Custom Furniture Contractor in Aligarh | Furniture Vibe',
    titleHi: 'कस्टम फर्नीचर कॉन्ट्रैक्टर अलीगढ़ | Furniture Vibe',
    descEn: 'Bespoke custom furniture, wooden mandir, dining tables, and full-home carpentry contracting in Aligarh.',
    descHi: 'अलीगढ़ में डाइनिंग टेबल, मंदिर यूनिट और टर्नकी कस्टम वुडवर्क।',
    h1En: 'Custom Furniture',
    h1Hi: 'कस्टम फर्नीचर',
  },
  {
    enPath: '/services/drawers-cabinets',
    titleEn: 'Custom Drawers & Storage Cabinets in Aligarh | Furniture Vibe',
    titleHi: 'कस्टम ड्रॉअर और स्टोरेज कैबिनेट अलीगढ़ | Furniture Vibe',
    descEn: 'Custom drawers, crockery cabinets, shoe racks, and utility storage woodwork in Aligarh by Furniture Vibe.',
    descHi: 'अलीगढ़ में मजबूत ड्रॉअर, क्रॉकरी कैबिनेट और शू रैक निर्माण।',
    h1En: 'Drawers & Cabinets',
    h1Hi: 'ड्रॉअर और कैबिनेट',
  },
  {
    enPath: '/gallery',
    titleEn: 'Furniture Design Gallery | Furniture Vibe Aligarh',
    titleHi: 'फर्नीचर डिज़ाइन गैलरी | Furniture Vibe',
    descEn: 'Browse categorized furniture showcase imagery including modular kitchens, wardrobes, executive office desks, and custom woodwork.',
    descHi: 'मॉड्यूलर किचन, वॉर्डरोब, टीवी यूनिट और कस्टम फर्नीचर की श्रेणीवार गैलरी देखें।',
    h1En: 'Gallery',
    h1Hi: 'गैलरी',
  },
  {
    enPath: '/projects',
    titleEn: 'Furniture Projects & Studio Concepts | Furniture Vibe Aligarh',
    titleHi: 'फर्नीचर प्रोजेक्ट्स और पोर्टफोलियो | Furniture Vibe अलीगढ़',
    descEn: 'Explore verified completed furniture contracting projects and studio design concepts across Aligarh, with before-and-after documentation.',
    descHi: 'अलीगढ़ में हमारे मॉड्यूलर किचन, वॉर्डरोब और कस्टम फर्नीचर प्रोजेक्ट्स देखें।',
    h1En: 'Portfolio & Studio Concepts',
    h1Hi: 'प्रोजेक्ट्स और स्टूडियो डिज़ाइन कॉन्सेप्ट',
  },
  {
    enPath: '/pricing',
    titleEn: 'Furniture Pricing & Cost Calculator (INR) | Furniture Vibe Aligarh',
    titleHi: 'फर्नीचर दरें और कॉस्ट कैलकुलेटर | Furniture Vibe अलीगढ़',
    descEn: 'Calculate estimated furniture costs in INR for modular kitchens, wardrobes, almirahs, drawers, and custom woodwork in Aligarh.',
    descHi: 'मॉड्यूलर किचन, अलमारी और ड्रॉअर की प्रारंभिक दरें (₹) और इंटरैक्टिव फर्नीचर कॉस्ट कैलकुलेटर।',
    h1En: 'Transparent Base Rates & Cost Calculator',
    h1Hi: 'फर्नीचर दर सूची और कॉस्ट कैलकुलेटर',
  },
  {
    enPath: '/quote',
    titleEn: 'Get Free Furniture Quotation | Furniture Vibe Aligarh',
    titleHi: 'मुफ्त फर्नीचर कोटेशन पाएं | Furniture Vibe अलीगढ़',
    descEn: 'Submit your furniture measurements, preferred plywood grade, and optional design reference image for a free itemized quotation in Aligarh.',
    descHi: 'अलीगढ़ में मॉड्यूलर किचन, अलमारी या कस्टम फर्नीचर के लिए मुफ्त कोटेशन अनुरोध भेजें।',
    h1En: 'Get a Free Quotation',
    h1Hi: 'मुफ्त कोटेशन प्राप्त करें',
  },
  {
    enPath: '/contact',
    titleEn: 'Contact Us | Furniture Vibe Aligarh',
    titleHi: 'संपर्क करें | Furniture Vibe अलीगढ़',
    descEn: 'Contact Furniture Vibe in Aligarh, Uttar Pradesh for modular kitchen, wardrobe, and custom furniture contracting enquiries.',
    descHi: 'अलीगढ़, उत्तर प्रदेश में मॉड्यूलर किचन, वॉर्डरोब और कस्टम फर्नीचर के लिए संपर्क करें।',
    h1En: 'Contact Furniture Vibe',
    h1Hi: 'Furniture Vibe से संपर्क करें',
  },
  {
    enPath: '/faq',
    titleEn: 'Frequently Asked Questions | Furniture Vibe Aligarh',
    titleHi: 'अक्सर पूछे जाने वाले प्रश्न | Furniture Vibe',
    descEn: 'Answers to common questions about Furniture Vibe contracting, plywood grades, Aligarh site visits, pricing estimates, and timelines.',
    descHi: 'अलीगढ़ में मॉड्यूलर किचन, वॉर्डरोब सामग्री, समयसीमा और कोटेशन से जुड़े सामान्य सवाल।',
    h1En: 'Frequently Asked Questions',
    h1Hi: 'अक्सर पूछे जाने वाले प्रश्न',
  },
  {
    enPath: '/privacy-policy',
    titleEn: 'Privacy Policy | Furniture Vibe',
    titleHi: 'गोपनीयता नीति | Furniture Vibe',
    descEn: 'Privacy policy for Furniture Vibe detailing customer enquiry data handling, analytics privacy, and protection of contact records.',
    descHi: 'Furniture Vibe गोपनीयता नीति और ग्राहक डेटा सुरक्षा जानकारी।',
    h1En: 'Privacy Policy',
    h1Hi: 'गोपनीयता नीति',
  },
  {
    enPath: '/terms-and-conditions',
    titleEn: 'Terms & Conditions | Furniture Vibe',
    titleHi: 'नियम एवं शर्तें | Furniture Vibe',
    descEn: 'Terms and conditions for Furniture Vibe furniture contracting estimates, site measurements, materials, and project timelines.',
    descHi: 'Furniture Vibe नियम एवं शर्तें।',
    h1En: 'Terms & Conditions',
    h1Hi: 'नियम एवं शर्तें',
  },
];

const DEFAULT_PROJECT_SLUGS = [
  'concept-fluted-walnut-modular-kitchen',
  'concept-illuminated-wardrobe-bedroom',
  'concept-executive-desk-tv-console',
];

const REDIRECT_MAP: Record<string, string> = {
  '/home': '/',
  '/quotation': '/quote',
  '/get-quote': '/quote',
  '/kitchen': '/services/modular-kitchen',
  '/modular-kitchen': '/services/modular-kitchen',
  '/almirah': '/services/wardrobe-almirah',
  '/wardrobe': '/services/wardrobe-almirah',
  '/wardrobes': '/services/wardrobe-almirah',
  '/contact-us': '/contact',
  '/about-us': '/about',
  '/privacy': '/privacy-policy',
  '/terms': '/terms-and-conditions',
};

// Sliding-window rate limiter
const rateBuckets = new Map<string, number[]>();
function createRateLimiter(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const list = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
    if (list.length >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment before trying again.' });
      return;
    }
    list.push(now);
    rateBuckets.set(key, list);
    next();
  };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getBaseOrigin(req: Request): string {
  if (runtimeSeo.canonicalBaseUrl) {
    return runtimeSeo.canonicalBaseUrl.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0] || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0] || req.headers.host || 'localhost:3000';
  return `${proto}://${host}`.replace(/\/+$/, '');
}

async function verifyAdminToken(req: Request): Promise<{ uid: string; email: string } | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token || !firebaseConfig.projectId) return null;

  try {
    const { payload } = await jose.jwtVerify(token, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${firebaseConfig.projectId}`,
      audience: firebaseConfig.projectId,
    });

    const email = typeof payload.email === 'string' ? payload.email.toLowerCase() : '';
    const emailVerified = payload.email_verified === true;
    const sub = typeof payload.sub === 'string' ? payload.sub : '';
    if (!emailVerified || email !== PRIMARY_ADMIN_EMAIL.toLowerCase() || !sub) {
      return null;
    }
    return { uid: sub, email };
  } catch {
    return null;
  }
}

interface FirestoreDocSummary {
  slug: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  updatedAt: string;
}

async function fetchPublishedFromFirestoreRest(): Promise<{
  services: FirestoreDocSummary[];
  projects: FirestoreDocSummary[];
}> {
  if (!firebaseConfig.projectId || !firebaseConfig.firestoreDatabaseId) {
    return { services: [], projects: [] };
  }

  const base = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents`;

  const parseString = (fields: Record<string, { stringValue?: string; booleanValue?: boolean }> | undefined, key: string) =>
    fields?.[key]?.stringValue || '';
  const parseBool = (fields: Record<string, { stringValue?: string; booleanValue?: boolean }> | undefined, key: string) =>
    fields?.[key]?.booleanValue === true;

  try {
    const [svcRes, projRes, settingsRes] = await Promise.all([
      fetch(`${base}/services?pageSize=50`),
      fetch(`${base}/projects?pageSize=50`),
      fetch(`${base}/settings/public`),
    ]);

    if (settingsRes.ok) {
      const sJson = (await settingsRes.json()) as { fields?: Record<string, { stringValue?: string; booleanValue?: boolean }> };
      const f = sJson.fields;
      if (f) {
        if (parseString(f, 'gscMetaVerification')) runtimeSeo.gscMetaVerification = parseString(f, 'gscMetaVerification');
        if (parseString(f, 'gscHtmlFilename')) runtimeSeo.gscHtmlFilename = parseString(f, 'gscHtmlFilename');
        if (parseString(f, 'canonicalBaseUrl')) runtimeSeo.canonicalBaseUrl = parseString(f, 'canonicalBaseUrl');
        if (parseString(f, 'businessName')) runtimeSeo.businessName = parseString(f, 'businessName');
        if (parseString(f, 'phone')) runtimeSeo.phone = parseString(f, 'phone');
        if (parseString(f, 'address')) runtimeSeo.address = parseString(f, 'address');
        runtimeSeo.detailsVerified = parseBool(f, 'detailsVerified');
      }
    }

    const services: FirestoreDocSummary[] = [];
    if (svcRes.ok) {
      const json = (await svcRes.json()) as {
        documents?: Array<{ updateTime?: string; fields?: Record<string, { stringValue?: string; booleanValue?: boolean }> }>;
      };
      for (const docItem of json.documents || []) {
        if (parseBool(docItem.fields, 'published')) {
          const slug = parseString(docItem.fields, 'slug');
          if (slug) {
            services.push({
              slug,
              titleEn: parseString(docItem.fields, 'titleEn'),
              titleHi: parseString(docItem.fields, 'titleHi'),
              descEn: parseString(docItem.fields, 'shortDescEn'),
              descHi: parseString(docItem.fields, 'shortDescHi'),
              updatedAt: docItem.updateTime || new Date().toISOString(),
            });
          }
        }
      }
    }

    const projects: FirestoreDocSummary[] = [];
    if (projRes.ok) {
      const json = (await projRes.json()) as {
        documents?: Array<{ updateTime?: string; fields?: Record<string, { stringValue?: string; booleanValue?: boolean }> }>;
      };
      for (const docItem of json.documents || []) {
        if (parseBool(docItem.fields, 'published')) {
          const slug = parseString(docItem.fields, 'slug');
          if (slug) {
            projects.push({
              slug,
              titleEn: parseString(docItem.fields, 'titleEn'),
              titleHi: parseString(docItem.fields, 'titleHi'),
              descEn: parseString(docItem.fields, 'summaryEn'),
              descHi: parseString(docItem.fields, 'summaryHi'),
              updatedAt: docItem.updateTime || new Date().toISOString(),
            });
          }
        }
      }
    }

    return { services, projects };
  } catch {
    return { services: [], projects: [] };
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  // Baseline Security Headers (iframe-safe for AI Studio preview)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Serve uploaded images safely
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      fallthrough: true,
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=86400');
      },
    })
  );

  // 1. Enquiry Preflight Validation & Spam Protection
  app.post('/api/enquiries/preflight', createRateLimiter(12, 10 * 60 * 1000), (req, res) => {
    const body = req.body as Record<string, unknown>;
    const honeypot = typeof body.honeypot === 'string' ? body.honeypot : '';
    const elapsedMs = typeof body.elapsedMs === 'number' ? body.elapsedMs : 5000;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const mobile = typeof body.mobile === 'string' ? body.mobile.replace(/\D/g, '') : '';
    const city = typeof body.city === 'string' ? body.city.trim() : '';
    const category = typeof body.category === 'string' ? body.category.trim() : '';

    if (honeypot.length > 0 || elapsedMs < 800) {
      res.status(400).json({ ok: false, error: 'Automated submission rejected.' });
      return;
    }
    if (name.length < 2 || name.length > 120) {
      res.status(400).json({ ok: false, error: 'Please provide a valid full name.' });
      return;
    }
    if (!/^[6-9][0-9]{9}$/.test(mobile)) {
      res.status(400).json({ ok: false, error: 'Please provide a valid 10-digit Indian mobile number.' });
      return;
    }
    if (city.length < 2 || city.length > 100) {
      res.status(400).json({ ok: false, error: 'Please provide a valid city or locality.' });
      return;
    }
    if (!category) {
      res.status(400).json({ ok: false, error: 'Please select a furniture category.' });
      return;
    }

    res.json({ ok: true });
  });

  // 2. Secure Reference / Gallery Image Upload with Magic-Byte Validation & Path Confinement
  app.post('/api/upload', createRateLimiter(20, 10 * 60 * 1000), (req, res) => {
    const body = req.body as { filename?: string; mimeType?: string; dataUrl?: string };
    const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
    const match = /^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);

    if (!match) {
      res.status(400).json({ error: 'Only valid JPG, PNG, or WebP images are permitted.' });
      return;
    }

    const mimeSubtype = match[2];
    const buffer = Buffer.from(match[3], 'base64');
    if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must be under 2MB.' });
      return;
    }

    // Magic-byte signature check
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    const isWebp =
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';

    if ((mimeSubtype === 'jpeg' && !isJpeg) || (mimeSubtype === 'png' && !isPng) || (mimeSubtype === 'webp' && !isWebp)) {
      res.status(400).json({ error: 'Image file header does not match declared image format.' });
      return;
    }

    const ext = mimeSubtype === 'jpeg' ? 'jpg' : mimeSubtype;
    const safeName = `${Date.now().toString(36)}-${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, safeName);

    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.json({ url: `/uploads/${safeName}` });
  });

  // 3. Admin SEO Sync Endpoint
  app.post('/api/seo/sync', async (req, res) => {
    const admin = await verifyAdminToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Unauthorized administrator request.' });
      return;
    }
    const body = req.body as Partial<RuntimeSeoState>;
    if (typeof body.gscMetaVerification === 'string') {
      runtimeSeo.gscMetaVerification = body.gscMetaVerification.trim().slice(0, 200);
    }
    if (typeof body.gscHtmlFilename === 'string') {
      runtimeSeo.gscHtmlFilename = body.gscHtmlFilename.trim().slice(0, 120);
    }
    if (typeof body.canonicalBaseUrl === 'string') {
      runtimeSeo.canonicalBaseUrl = body.canonicalBaseUrl.trim().replace(/\/+$/, '').slice(0, 300);
    }
    res.json({ ok: true, runtimeSeo });
  });

  // 4. Google Search Console Verification HTML File Route
  app.get(/^\/(google[a-zA-Z0-9]+\.html)$/, async (req, res, next) => {
    await fetchPublishedFromFirestoreRest();
    const requestedFile = req.params[0];
    if (runtimeSeo.gscHtmlFilename && runtimeSeo.gscHtmlFilename === requestedFile) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.status(200).send(`google-site-verification: ${requestedFile}`);
      return;
    }
    next();
  });

  // 5. Dynamic robots.txt
  app.get('/robots.txt', (req, res) => {
    const origin = getBaseOrigin(req);
    const body = [
      'User-agent: *',
      'Allow: /',
      'Allow: /src/assets/',
      'Allow: /assets/',
      'Allow: /uploads/',
      'Disallow: /admin',
      'Disallow: /admin/',
      'Disallow: /api/',
      '',
      `Sitemap: ${origin}/sitemap.xml`,
    ].join('\n');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.status(200).send(body);
  });

  // 6. Dynamic XML Sitemap (includes published public pages, services, projects, and Hindi alternates; excludes admin/unpublished)
  app.get('/sitemap.xml', async (req, res) => {
    const origin = getBaseOrigin(req);
    const { services, projects } = await fetchPublishedFromFirestoreRest();
    const today = new Date().toISOString().split('T')[0];

    const urlEntries = new Map<string, { loc: string; hiLoc: string; lastmod: string }>();

    for (const r of STATIC_PUBLIC_ROUTES) {
      const enLoc = `${origin}${r.enPath}`;
      const hiLoc = `${origin}${r.enPath === '/' ? '/hi' : `/hi${r.enPath}`}`;
      urlEntries.set(r.enPath, { loc: enLoc, hiLoc, lastmod: today });
    }

    for (const svc of services) {
      const p = `/services/${svc.slug}`;
      urlEntries.set(p, {
        loc: `${origin}${p}`,
        hiLoc: `${origin}/hi${p}`,
        lastmod: svc.updatedAt.slice(0, 10),
      });
    }

    for (const slug of DEFAULT_PROJECT_SLUGS) {
      const p = `/projects/${slug}`;
      urlEntries.set(p, {
        loc: `${origin}${p}`,
        hiLoc: `${origin}/hi${p}`,
        lastmod: today,
      });
    }

    for (const proj of projects) {
      const p = `/projects/${proj.slug}`;
      urlEntries.set(p, {
        loc: `${origin}${p}`,
        hiLoc: `${origin}/hi${p}`,
        lastmod: proj.updatedAt.slice(0, 10),
      });
    }

    const xmlRows: string[] = [];
    for (const entry of urlEntries.values()) {
      xmlRows.push(
        `  <url>\n` +
          `    <loc>${escapeHtml(entry.loc)}</loc>\n` +
          `    <xhtml:link rel="alternate" hreflang="en-IN" href="${escapeHtml(entry.loc)}" />\n` +
          `    <xhtml:link rel="alternate" hreflang="hi-IN" href="${escapeHtml(entry.hiLoc)}" />\n` +
          `    <lastmod>${entry.lastmod}</lastmod>\n` +
          `  </url>`,
        `  <url>\n` +
          `    <loc>${escapeHtml(entry.hiLoc)}</loc>\n` +
          `    <xhtml:link rel="alternate" hreflang="en-IN" href="${escapeHtml(entry.loc)}" />\n` +
          `    <xhtml:link rel="alternate" hreflang="hi-IN" href="${escapeHtml(entry.hiLoc)}" />\n` +
          `    <lastmod>${entry.lastmod}</lastmod>\n` +
          `  </url>`
      );
    }

    const xml =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
      `${xmlRows.join('\n')}\n` +
      `</urlset>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.status(200).send(xml);
  });

  // 7. Google Search Console API Proxy (Real Data Only, Honest Unconfigured Status)
  app.get('/api/gsc/performance', createRateLimiter(20, 10 * 60 * 1000), async (req, res) => {
    const admin = await verifyAdminToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Unauthorized administrator request.' });
      return;
    }

    const rawCreds = process.env.GSC_SERVICE_ACCOUNT_JSON;
    const siteUrl = process.env.GSC_SITE_URL;

    if (!rawCreds || !siteUrl) {
      res.json({
        configured: false,
        reason: 'GSC_SERVICE_ACCOUNT_JSON or GSC_SITE_URL environment variables are not configured on the server.',
        setupSteps: [
          'Create a Google Cloud Service Account in your GCP project and download its JSON key.',
          'Enable the Google Search Console API in Google Cloud Console.',
          'Add the Service Account email as a Restricted or Full user inside your Google Search Console property.',
          'Set GSC_SERVICE_ACCOUNT_JSON and GSC_SITE_URL in your server environment / Secrets panel.',
        ],
      });
      return;
    }

    try {
      const creds = JSON.parse(rawCreds) as { client_email: string; private_key: string };
      const privateKey = await jose.importPKCS8(creds.private_key, 'RS256');
      const jwt = await new jose.SignJWT({
        scope: 'https://www.googleapis.com/auth/webmasters.readonly',
      })
        .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
        .setIssuer(creds.client_email)
        .setAudience('https://oauth2.googleapis.com/token')
        .setIssuedAt()
        .setExpirationTime('1h')
        .sign(privateKey);

      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
          assertion: jwt,
        }),
      });

      const tokenJson = (await tokenRes.json()) as { access_token?: string; error_description?: string };
      if (!tokenRes.ok || !tokenJson.access_token) {
        res.status(502).json({
          configured: false,
          reason: tokenJson.error_description || 'Failed to exchange Search Console service account token.',
        });
        return;
      }

      const endDate = new Date().toISOString().slice(0, 10);
      const startDate = new Date(Date.now() - 28 * 86400000).toISOString().slice(0, 10);
      const apiEndpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`;

      const [queriesRes, pagesRes] = await Promise.all([
        fetch(apiEndpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${tokenJson.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ startDate, endDate, dimensions: ['query'], rowLimit: 10 }),
        }),
        fetch(apiEndpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${tokenJson.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ startDate, endDate, dimensions: ['page'], rowLimit: 10 }),
        }),
      ]);

      const queriesJson = (await queriesRes.json()) as {
        rows?: Array<{ keys: string[]; clicks: number; impressions: number; ctr: number; position: number }>;
      };
      const pagesJson = (await pagesRes.json()) as {
        rows?: Array<{ keys: string[]; clicks: number; impressions: number; ctr: number; position: number }>;
      };

      const topQueries = (queriesJson.rows || []).map((r) => ({
        query: r.keys[0],
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: r.ctr,
        position: r.position,
      }));

      const topPages = (pagesJson.rows || []).map((r) => ({
        page: r.keys[0],
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: r.ctr,
        position: r.position,
      }));

      const totals = topQueries.reduce(
        (acc, q) => ({
          clicks: acc.clicks + q.clicks,
          impressions: acc.impressions + q.impressions,
          ctr: 0,
          position: acc.position + q.position,
        }),
        { clicks: 0, impressions: 0, ctr: 0, position: 0 }
      );

      totals.ctr = totals.impressions > 0 ? totals.clicks / totals.impressions : 0;
      totals.position = topQueries.length > 0 ? totals.position / topQueries.length : 0;

      res.json({
        configured: true,
        siteUrl,
        dateRange: { startDate, endDate },
        totals,
        topQueries,
        topPages,
      });
    } catch (err) {
      res.status(500).json({
        configured: false,
        reason: err instanceof Error ? err.message : 'Search Console API error.',
      });
    }
  });

  // 8. Automated Live SEO Diagnostics Endpoint
  app.get('/api/seo/diagnostics', createRateLimiter(15, 5 * 60 * 1000), async (req, res) => {
    const admin = await verifyAdminToken(req);
    if (!admin) {
      res.status(401).json({ error: 'Unauthorized administrator request.' });
      return;
    }

    const port = Number(process.env.PORT || 3000);
    const localBase = `http://127.0.0.1:${port}`;
    const checks: Array<{
      id: string;
      category: string;
      target: string;
      status: 'PASS' | 'WARNING' | 'FAIL';
      message: string;
      recommendation?: string;
    }> = [];

    const seenTitles = new Map<string, string>();
    const seenDescs = new Map<string, string>();

    const auditPaths = ['/', '/about', '/services', '/services/modular-kitchen', '/pricing', '/quote', '/contact', '/hi'];

    for (const routePath of auditPaths) {
      try {
        const resp = await fetch(`${localBase}${routePath}`);
        const html = await resp.text();

        const titleMatch = /<title>([^<]+)<\/title>/i.exec(html);
        const descMatch = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html);
        const canonicalMatch = /<link\s+rel="canonical"\s+href="([^"]*)"/i.exec(html);
        const hasNoindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);
        const ldJsonMatch = /<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i.exec(html);

        if (resp.status !== 200) {
          checks.push({
            id: `status-${routePath}`,
            category: 'HTTP Status',
            target: routePath,
            status: 'FAIL',
            message: `Expected HTTP 200 but got ${resp.status}.`,
            recommendation: 'Verify route handler returns HTTP 200 for published public URLs.',
          });
        } else {
          checks.push({
            id: `status-${routePath}`,
            category: 'HTTP Status',
            target: routePath,
            status: 'PASS',
            message: 'Returned HTTP 200 OK.',
          });
        }

        if (!titleMatch?.[1]) {
          checks.push({
            id: `title-${routePath}`,
            category: 'Title Tag',
            target: routePath,
            status: 'FAIL',
            message: 'Missing <title> tag.',
            recommendation: 'Add a unique descriptive <title> between 30 and 60 characters.',
          });
        } else {
          const t = titleMatch[1].trim();
          const prev = seenTitles.get(t);
          if (prev) {
            checks.push({
              id: `title-${routePath}`,
              category: 'Duplicate Title',
              target: routePath,
              status: 'FAIL',
              message: `Duplicate title shared with ${prev}: "${t}"`,
              recommendation: 'Ensure every route outputs a unique <title>.',
            });
          } else {
            seenTitles.set(t, routePath);
            checks.push({
              id: `title-${routePath}`,
              category: 'Title Tag',
              target: routePath,
              status: t.length >= 25 && t.length <= 70 ? 'PASS' : 'WARNING',
              message: `Title length ${t.length} chars: "${t}"`,
              recommendation: t.length < 25 || t.length > 70 ? 'Aim for 30–60 characters.' : undefined,
            });
          }
        }

        if (!descMatch?.[1]) {
          checks.push({
            id: `desc-${routePath}`,
            category: 'Meta Description',
            target: routePath,
            status: 'FAIL',
            message: 'Missing meta description.',
          });
        } else {
          const d = descMatch[1].trim();
          const prevD = seenDescs.get(d);
          if (prevD) {
            checks.push({
              id: `desc-${routePath}`,
              category: 'Duplicate Description',
              target: routePath,
              status: 'FAIL',
              message: `Duplicate description shared with ${prevD}.`,
            });
          } else {
            seenDescs.set(d, routePath);
            checks.push({
              id: `desc-${routePath}`,
              category: 'Meta Description',
              target: routePath,
              status: d.length >= 70 && d.length <= 170 ? 'PASS' : 'WARNING',
              message: `Meta description length ${d.length} chars.`,
            });
          }
        }

        checks.push({
          id: `canonical-${routePath}`,
          category: 'Canonical URL',
          target: routePath,
          status: canonicalMatch?.[1] ? 'PASS' : 'FAIL',
          message: canonicalMatch?.[1] ? `Canonical: ${canonicalMatch[1]}` : 'Missing canonical link.',
        });

        checks.push({
          id: `noindex-${routePath}`,
          category: 'Indexability',
          target: routePath,
          status: hasNoindex ? 'FAIL' : 'PASS',
          message: hasNoindex ? 'Accidental noindex detected on public page!' : 'Publicly indexable (no noindex tag).',
        });

        let ldValid = false;
        if (ldJsonMatch?.[1]) {
          try {
            JSON.parse(ldJsonMatch[1]);
            ldValid = true;
          } catch {
            ldValid = false;
          }
        }
        checks.push({
          id: `jsonld-${routePath}`,
          category: 'Structured Data',
          target: routePath,
          status: ldValid ? 'PASS' : 'FAIL',
          message: ldValid ? 'Valid JSON-LD Schema.org payload detected.' : 'Invalid or missing JSON-LD payload.',
        });
      } catch (err) {
        checks.push({
          id: `err-${routePath}`,
          category: 'Route Crawl',
          target: routePath,
          status: 'FAIL',
          message: err instanceof Error ? err.message : 'Failed to inspect route.',
        });
      }
    }

    // Check sitemap.xml
    const smRes = await fetch(`${localBase}/sitemap.xml`);
    const smText = await smRes.text();
    const smHasAdmin = smText.includes('/admin');
    const smValid = smRes.status === 200 && smText.includes('<urlset') && smText.includes('<loc>') && !smHasAdmin;
    checks.push({
      id: 'sitemap-xml',
      category: 'XML Sitemap',
      target: '/sitemap.xml',
      status: smValid ? 'PASS' : 'FAIL',
      message: smValid
        ? 'Valid XML sitemap generated; excludes /admin routes.'
        : 'Sitemap XML validation failed or exposes /admin routes.',
    });

    // Check robots.txt
    const rbRes = await fetch(`${localBase}/robots.txt`);
    const rbText = await rbRes.text();
    const rbOk = rbRes.status === 200 && rbText.includes('Disallow: /admin') && rbText.includes('Sitemap:');
    checks.push({
      id: 'robots-txt',
      category: 'Robots.txt',
      target: '/robots.txt',
      status: rbOk ? 'PASS' : 'FAIL',
      message: rbOk ? 'Valid robots.txt disallowing /admin and linking sitemap.xml.' : 'robots.txt missing required rules.',
    });

    // Check 404 status code
    const nfRes = await fetch(`${localBase}/non-existent-seo-check-404`);
    checks.push({
      id: 'status-404',
      category: '404 Status Code',
      target: '/non-existent-seo-check-404',
      status: nfRes.status === 404 ? 'PASS' : 'FAIL',
      message: nfRes.status === 404 ? 'Unknown URL properly returns HTTP 404.' : `Returned ${nfRes.status} instead of 404.`,
    });

    // Check 301 redirect
    const rdRes = await fetch(`${localBase}/home`, { redirect: 'manual' });
    checks.push({
      id: 'redirect-301',
      category: '301 Redirect',
      target: '/home -> /',
      status: rdRes.status === 301 ? 'PASS' : 'FAIL',
      message: rdRes.status === 301 ? 'Legacy /home path issues proper 301 permanent redirect.' : `Returned ${rdRes.status} instead of 301.`,
    });

    // Check /admin/login noindex
    const admRes = await fetch(`${localBase}/admin/login`);
    const admHtml = await admRes.text();
    const admNoindex = /noindex/i.test(admHtml);
    checks.push({
      id: 'admin-noindex',
      category: 'Admin Privacy',
      target: '/admin/login',
      status: admNoindex ? 'PASS' : 'FAIL',
      message: admNoindex ? '/admin/login enforces noindex, nofollow.' : '/admin/login is missing noindex directive.',
    });

    res.json({ checks });
  });

  // 9. 301 Redirects for legacy aliases & trailing slashes
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/uploads') || req.path.startsWith('/src/')) {
      next();
      return;
    }

    if (req.path.length > 1 && req.path.endsWith('/')) {
      const target = req.path.replace(/\/+$/, '') || '/';
      res.redirect(301, target);
      return;
    }

    if (REDIRECT_MAP[req.path]) {
      res.redirect(301, REDIRECT_MAP[req.path]);
      return;
    }

    next();
  });

  // Vite dev middleware or production static build
  const isProd = process.env.NODE_ENV === 'production';
  let viteServer: Awaited<ReturnType<typeof import('vite').createServer>> | null = null;
  if (!isProd) {
    const { createServer } = await import('vite');
    viteServer = await createServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(viteServer.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir, { index: false }));
  }

  // Catch-all SSR/Prerendered SEO Metadata & True 404 Handler
  app.use(async (req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/assets') || req.path.startsWith('/src/')) {
      next();
      return;
    }

    try {
      const origin = getBaseOrigin(req);
      const rawPath = req.path;
      const isAdminRoute = rawPath === '/admin' || rawPath.startsWith('/admin/');
      const isHi = rawPath === '/hi' || rawPath.startsWith('/hi/');
      const normalizedEnPath = isHi ? rawPath.slice(3) || '/' : rawPath;

      const { services, projects } = await fetchPublishedFromFirestoreRest();

      let matchedMeta: PublicRouteMeta | undefined = STATIC_PUBLIC_ROUTES.find((r) => r.enPath === normalizedEnPath);
      if (!matchedMeta && normalizedEnPath.startsWith('/services/')) {
        const slug = normalizedEnPath.slice('/services/'.length);
        const foundSvc = services.find((s) => s.slug === slug);
        if (foundSvc) {
          matchedMeta = {
            enPath: normalizedEnPath,
            titleEn: `${foundSvc.titleEn} in Aligarh | Furniture Vibe`,
            titleHi: `${foundSvc.titleHi} अलीगढ़ | Furniture Vibe`,
            descEn: foundSvc.descEn || 'Custom furniture service by Furniture Vibe in Aligarh.',
            descHi: foundSvc.descHi || 'अलीगढ़ में Furniture Vibe की कस्टम फर्नीचर सेवा।',
            h1En: foundSvc.titleEn,
            h1Hi: foundSvc.titleHi,
          };
        }
      }
      if (!matchedMeta && normalizedEnPath.startsWith('/projects/')) {
        const slug = normalizedEnPath.slice('/projects/'.length);
        const foundProj = projects.find((p) => p.slug === slug);
        if (foundProj || DEFAULT_PROJECT_SLUGS.includes(slug)) {
          matchedMeta = {
            enPath: normalizedEnPath,
            titleEn: foundProj ? `${foundProj.titleEn} | Furniture Vibe` : 'Furniture Project Showcase | Furniture Vibe',
            titleHi: foundProj ? `${foundProj.titleHi} | Furniture Vibe` : 'फर्नीचर प्रोजेक्ट शोकेस | Furniture Vibe',
            descEn: foundProj?.descEn || 'Project craftsmanship and before/after showcase by Furniture Vibe in Aligarh.',
            descHi: foundProj?.descHi || 'Furniture Vibe का प्रोजेक्ट शोकेस।',
            h1En: foundProj?.titleEn || 'Project Showcase',
            h1Hi: foundProj?.titleHi || 'प्रोजेक्ट शोकेस',
          };
        }
      }

      const isKnownRoute = isAdminRoute || Boolean(matchedMeta);
      const statusCode = isKnownRoute ? 200 : 404;

      const pageTitle = isAdminRoute
        ? 'Admin Portal | Furniture Vibe'
        : matchedMeta
        ? isHi
          ? matchedMeta.titleHi
          : matchedMeta.titleEn
        : '404 – Page Not Found | Furniture Vibe';

      const pageDesc = isAdminRoute
        ? 'Private administrator console for Furniture Vibe.'
        : matchedMeta
        ? isHi
          ? matchedMeta.descHi
          : matchedMeta.descEn
        : 'The requested page could not be found on Furniture Vibe.';

      const canonicalUrl = `${origin}${rawPath}`;
      const hiAltUrl = `${origin}${normalizedEnPath === '/' ? '/hi' : `/hi${normalizedEnPath}`}`;
      const enAltUrl = `${origin}${normalizedEnPath}`;

      const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': `${origin}/#organization`,
            name: runtimeSeo.businessName || 'Furniture Vibe',
            url: origin,
            description: 'Design • Craft • Quality. Furniture contractor in Aligarh, Uttar Pradesh.',
          },
          {
            '@type': 'WebSite',
            '@id': `${origin}/#website`,
            url: origin,
            name: runtimeSeo.businessName || 'Furniture Vibe',
            inLanguage: isHi ? 'hi-IN' : 'en-IN',
          },
          {
            '@type': 'WebPage',
            '@id': `${canonicalUrl}#webpage`,
            url: canonicalUrl,
            name: pageTitle,
            description: pageDesc,
            isPartOf: { '@id': `${origin}/#website` },
            inLanguage: isHi ? 'hi-IN' : 'en-IN',
          },
        ],
      };

      const ssrHeadTags = [
        `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
        !isAdminRoute && isKnownRoute
          ? `<link rel="alternate" hreflang="en-IN" href="${escapeHtml(enAltUrl)}" />\n    <link rel="alternate" hreflang="hi-IN" href="${escapeHtml(hiAltUrl)}" />\n    <link rel="alternate" hreflang="x-default" href="${escapeHtml(enAltUrl)}" />`
          : '',
        isAdminRoute || !isKnownRoute
          ? `<meta name="robots" content="noindex, nofollow" />`
          : `<meta name="robots" content="index, follow" />`,
        runtimeSeo.gscMetaVerification
          ? `<meta name="google-site-verification" content="${escapeHtml(runtimeSeo.gscMetaVerification)}" />`
          : '',
        `<script type="application/ld+json" data-fv-jsonld="true">${JSON.stringify(jsonLd)}</script>`,
      ]
        .filter(Boolean)
        .join('\n    ');

      const ssrBody = matchedMeta
        ? `<div style="font-family:sans-serif;max-width:960px;margin:40px auto;padding:20px;color:#252522">` +
          `<h1>${escapeHtml(isHi ? matchedMeta.h1Hi : matchedMeta.h1En)}</h1>` +
          `<p>${escapeHtml(pageDesc)}</p>` +
          `<p>Furniture Vibe · Aligarh, Uttar Pradesh · Design • Craft • Quality</p>` +
          `</div>`
        : '';

      const templatePath = isProd
        ? path.resolve(ROOT_DIR, 'dist/index.html')
        : path.resolve(ROOT_DIR, 'index.html');
      let html = fs.readFileSync(templatePath, 'utf8');

      if (viteServer) {
        html = await viteServer.transformIndexHtml(req.originalUrl, html);
      }

      html = html
        .replace(/<html lang="[^"]*">/, `<html lang="${isHi ? 'hi-IN' : 'en-IN'}">`)
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(pageTitle)}</title>`)
        .replace(
          /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
          `<meta name="description" content="${escapeHtml(pageDesc)}" />`
        )
        .replace(
          /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
          `<meta property="og:title" content="${escapeHtml(pageTitle)}" />`
        )
        .replace(
          /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
          `<meta property="og:description" content="${escapeHtml(pageDesc)}" />`
        )
        .replace(
          /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
          `<meta name="twitter:title" content="${escapeHtml(pageTitle)}" />`
        )
        .replace(
          /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
          `<meta name="twitter:description" content="${escapeHtml(pageDesc)}" />`
        )
        .replace('<!--SSR_HEAD_PLACEHOLDER-->', ssrHeadTags)
        .replace('<!--SSR_BODY_PLACEHOLDER-->', ssrBody);

      if (isAdminRoute) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.status(statusCode).send(html);
    } catch (err) {
      next(err);
    }
  });

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Furniture Vibe server running at http://0.0.0.0:${port}`);
  });
}

void startServer();
