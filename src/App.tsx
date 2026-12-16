import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { BuiltWithThemPage } from './pages/BuiltWithThemPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { ResourceReaderPage } from './pages/ResourceReaderPage';
import { ConsultPage } from './pages/ConsultPage';
import { AdminPage } from './pages/AdminPage';
import { DesignSystemPage } from './pages/DesignSystemPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
};

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Application render error:', error);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-paper text-charcoal flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-sand/70 border border-ochre/35 rounded-xl p-8 text-center space-y-4">
            <h1 className="font-serif text-2xl font-semibold text-forest">
              Refreshing Page
            </h1>
            <p className="text-sm text-slate-warm leading-relaxed">
              The site was recently updated. Please reload to load the latest version.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-forest hover:bg-forest-hover text-paper text-sm font-semibold transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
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
    </AppErrorBoundary>
  );
}
