import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import DiscoveryHome from '@/components/home/DiscoveryHome';
import MediaDetailPage from '@/components/details/MediaDetailPage';
import Footer from '@/components/layout/Footer';
import VerdictModal from '@/components/verdicts/VerdictModal';
import ScrollManager from '@/components/common/ScrollManager';
import CommandPalette from '@/components/search/CommandPalette';
import { MediaType } from '@/types/media';

function MediaDetailRoute({ mediaType }: { mediaType: MediaType }) {
  const { id } = useParams<{ id: string }>();
  return <MediaDetailPage key={`${mediaType}-${id}`} mediaType={mediaType} />;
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
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ScrollManager />
        <div className="min-h-screen bg-minimal-canvas text-white font-sans flex flex-col selection:bg-white selection:text-[#304957]">
          {/* Skip to Content for Accessibility */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:text-[#304957] focus:text-xs focus:font-mono focus:rounded focus:outline-none"
          >
            Skip to main content
          </a>

          {/* Global Navigation Header */}
          <Navbar />

          {/* Main Content Landmark with Dynamic Routes */}
          <main id="main-content" className="flex-1 bg-minimal-canvas relative z-0 isolate" role="main">
            <Routes>
              {/* Route 1: Homepage Discovery Feed */}
              <Route path="/" element={<DiscoveryHome />} />

              {/* Route 2: Movie Detail Page */}
              <Route path="/movie/:id" element={<MediaDetailRoute mediaType="movie" />} />

              {/* Route 3: TV Series Detail Page */}
              <Route path="/tv/:id" element={<MediaDetailRoute mediaType="tv" />} />

              {/* Route 4: Fallback to Home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* Global Footer */}
          <Footer />

          {/* Community Verdict Submission & Detail Modal */}
          <VerdictModal />

          {/* Global Omni-Search Command Palette (Milestone 4) */}
          <CommandPalette />
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
