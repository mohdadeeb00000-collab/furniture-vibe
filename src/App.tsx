import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { SiteDataProvider } from './context/SiteDataContext';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { PrivacyPolicyPage, TermsConditionsPage } from './pages/LegalPages';
import { NotFoundPage } from './pages/NotFoundPage';
import { PricingPage } from './pages/PricingPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { QuotePage } from './pages/QuotePage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { ServicesPage } from './pages/ServicesPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';

const PublicRoutes: React.FC = () => (
  <Layout>
    <Routes>
      {/* English Primary Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/services/modular-kitchen" element={<ServiceDetailPage forcedSlug="modular-kitchen" />} />
      <Route path="/services/wardrobe-almirah" element={<ServiceDetailPage forcedSlug="wardrobe-almirah" />} />
      <Route path="/services/office-furniture" element={<ServiceDetailPage forcedSlug="office-furniture" />} />
      <Route path="/services/bedroom-furniture" element={<ServiceDetailPage forcedSlug="bedroom-furniture" />} />
      <Route path="/services/tv-units" element={<ServiceDetailPage forcedSlug="tv-units" />} />
      <Route path="/services/custom-furniture" element={<ServiceDetailPage forcedSlug="custom-furniture" />} />
      <Route path="/services/drawers-cabinets" element={<ServiceDetailPage forcedSlug="drawers-cabinets" />} />
      <Route path="/services/:slug" element={<ServiceDetailPage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route path="/projects/:slug" element={<ProjectDetailPage />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/quote" element={<QuotePage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/faq" element={<FaqPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/terms-and-conditions" element={<TermsConditionsPage />} />

      {/* Hindi SEO Routes (/hi/*) */}
      <Route path="/hi" element={<HomePage />} />
      <Route path="/hi/about" element={<AboutPage />} />
      <Route path="/hi/services" element={<ServicesPage />} />
      <Route path="/hi/services/:slug" element={<ServiceDetailPage />} />
      <Route path="/hi/gallery" element={<GalleryPage />} />
      <Route path="/hi/projects" element={<ProjectsPage />} />
      <Route path="/hi/projects/:slug" element={<ProjectDetailPage />} />
      <Route path="/hi/pricing" element={<PricingPage />} />
      <Route path="/hi/quote" element={<QuotePage />} />
      <Route path="/hi/contact" element={<ContactPage />} />
      <Route path="/hi/faq" element={<FaqPage />} />
      <Route path="/hi/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/hi/terms-and-conditions" element={<TermsConditionsPage />} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </Layout>
);

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <SiteDataProvider>
            <LanguageProvider>
              <Routes>
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin/*" element={<AdminDashboardPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="*" element={<PublicRoutes />} />
              </Routes>
            </LanguageProvider>
          </SiteDataProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
