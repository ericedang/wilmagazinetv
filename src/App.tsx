import React, { Component, lazy, ReactNode, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { AuthProvider } from './contexts/AuthContext';
import ContactFloating from './components/ContactFloating';
import BreakingNewsBar from './components/BreakingNewsBar';
import { useScrollToHash } from './hooks/useScrollToHash';
import { Toaster } from 'react-hot-toast';
import Seo from './components/Seo';
import PaymentResume from './components/PaymentResume';
import NotFound from './pages/NotFound';

// Chaque page se charge à la demande : un visiteur ne télécharge plus tout le tableau de bord.
const Home = lazy(() => import('./pages/Home'));
const Magazine = lazy(() => import('./pages/Magazine'));
const TV = lazy(() => import('./pages/TV'));
const Articles = lazy(() => import('./pages/Articles'));
const Events = lazy(() => import('./pages/Events'));
const Subscribe = lazy(() => import('./pages/Subscribe'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ArticleDetail = lazy(() => import('./pages/ArticleDetail'));
const Partenaires = lazy(() => import('./pages/Partenaires'));
const Paiement = lazy(() => import('./pages/Paiement'));
const Conditions = lazy(() => import('./pages/Conditions'));
const Galeries = lazy(() => import('./pages/Galeries'));

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean, error: any }> {
  state = { hasError: false, error: null as any };
  constructor(props: { children: ReactNode }) {
    super(props);
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }
  componentDidCatch(error: any, errorInfo: any) {
    console.error('Caught by ErrorBoundary:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return <div id="caught-error" style={{ padding: 20, color: 'red' }}><h1>Something went wrong.</h1><pre>{this.state.error?.toString()}</pre></div>;
    }
    return (this as any).props.children;
  }
}

export default function App() {
  useScrollToHash();
  
  return (
    <ErrorBoundary>
      <AuthProvider>
        <div className="flex flex-col min-h-[100dvh]">
          <Seo />
          <PaymentResume />
          <Navbar />
          <main className="flex-grow">
            <Suspense fallback={<div className="min-h-[100dvh]" />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/magazine" element={<Magazine />} />
              <Route path="/tv" element={<TV />} />
              <Route path="/articles" element={<Articles />} />
              <Route path="/articles/:id" element={<ArticleDetail />} />
              <Route path="/events" element={<Events />} />
              <Route path="/galeries" element={<Galeries />} />
              <Route path="/partenaires" element={<Partenaires />} />
              <Route path="/conditions-de-vente" element={<Conditions />} />
              <Route path="/paiement" element={<Paiement />} />
              <Route path="/subscribe" element={<Subscribe />} />
              <Route path="/dashboard" element={<ErrorBoundary><Dashboard /></ErrorBoundary>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          </main>
          <Footer />
          <ContactFloating />
          <BreakingNewsBar />
          <Toaster position="bottom-right" />
        </div>
      </AuthProvider>
    </ErrorBoundary>
  );
}
