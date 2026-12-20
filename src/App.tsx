import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import FloatingDock from '@/components/layout/FloatingDock';
import DiscoveryHome from '@/components/home/DiscoveryHome';
import MediaDetailPage from '@/components/details/MediaDetailPage';
import Footer from '@/components/layout/Footer';
import VerdictModal from '@/components/verdicts/VerdictModal';
import ScrollManager from '@/components/common/ScrollManager';
import CommandPalette from '@/components/search/CommandPalette';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import LoginPage from '@/components/auth/LoginPage';
import SignUpPage from '@/components/auth/SignUpPage';
import ForgotPasswordPage from '@/components/auth/ForgotPasswordPage';
import ResetPasswordPage from '@/components/auth/ResetPasswordPage';
import ProfilePage from '@/components/auth/ProfilePage';
import WatchlistPage from '@/components/vault/WatchlistPage';
import FavoritesPage from '@/components/vault/FavoritesPage';
import { useAuthStore } from '@/stores/auth-store';
import { MediaType } from '@/types/media';

function MediaDetailRoute({ mediaType }: { mediaType: MediaType }) {
  const { id } = useParams<{ id: string }>();
  return <MediaDetailPage key={`${mediaType}-${id}`} mediaType={mediaType} />;
}

function AuthSessionObserver() {
  const initialize = useAuthStore((state) => state.initialize);
  const isPasswordRecovery = useAuthStore((state) => state.isPasswordRecovery);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const cleanup = initialize();
    return cleanup;
  }, [initialize]);

  useEffect(() => {
    if (isPasswordRecovery && location.pathname !== '/reset-password') {
      navigate('/reset-password', { replace: true });
    }
  }, [isPasswordRecovery, location.pathname, navigate]);

  return null;
}

// Single QueryClient instance with 10-minute cache validity and zero automatic retry storms
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 10, // 10 minutes
      gcTime: 1000 * 60 * 60 * 24, // 24 hours
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthSessionObserver />
          <ScrollManager />
          <div className="min-h-screen bg-cv-canvas text-cv-text font-sans flex flex-col selection:bg-cv-accent/30 selection:text-cv-text transition-colors duration-300">
            {/* Skip to Content for Accessibility */}
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-cv-btn-primary focus:text-cv-btn-primary-text focus:text-xs focus:font-sans focus:font-medium focus:rounded focus:outline-none"
            >
              Skip to main content
            </a>

            {/* Global Navigation Header */}
            <Navbar />

            {/* Main Content Landmark with Dynamic Routes */}
            <main
              id="main-content"
              className="flex-1 bg-cv-canvas relative z-0 isolate transition-colors duration-300"
              role="main"
            >
            <Routes>
              {/* Public Discovery & Detail Routes */}
              <Route path="/" element={<DiscoveryHome />} />
              <Route path="/movie/:id" element={<MediaDetailRoute mediaType="movie" />} />
              <Route path="/tv/:id" element={<MediaDetailRoute mediaType="tv" />} />

              {/* Public Authentication Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Protected Member Vault & Profile Routes */}
              <Route
                path="/watchlist"
                element={
                  <ProtectedRoute>
                    <WatchlistPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/favorites"
                element={
                  <ProtectedRoute>
                    <FavoritesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Fallback to Home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* Global Footer */}
          <Footer />

          {/* 21st.dev Studio Floating Navigation Dock */}
          <FloatingDock />

          {/* Community Verdict Submission & Detail Modal */}
          <VerdictModal />

          {/* Global Omni-Search Command Palette (Milestone 4) */}
          <CommandPalette />
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  </MotionConfig>
  );
}
