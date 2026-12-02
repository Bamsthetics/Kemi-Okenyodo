import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { BuiltWithThemPage } from './pages/BuiltWithThemPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { ResourceReaderPage } from './pages/ResourceReaderPage';
import { ConsultPage } from './pages/ConsultPage';
import { AdminPage } from './pages/AdminPage';
import { DesignSystemPage } from './pages/DesignSystemPage';
import { ScrollProgressBar } from './components/MotionPrimitives';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
};

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ScrollProgressBar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/biography" element={<Navigate to="/" replace />} />
        <Route path="/builtwiththem" element={<BuiltWithThemPage />} />
        <Route path="/built-with-them" element={<BuiltWithThemPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/resources/:slug" element={<ResourceReaderPage />} />
        <Route path="/consult" element={<ConsultPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/design-system" element={<DesignSystemPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
