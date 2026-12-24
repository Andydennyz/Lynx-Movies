import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/app-layout.tsx";
import { DefaultProviders } from "./components/providers/default.tsx";
import { Spinner } from "./components/ui/spinner.tsx";
import {
  loadCategoryPage,
  loadContinuePage,
  loadExplorePage,
  loadGenresPage,
  loadHistoryPage,
  loadRecentPage,
  loadSettingsPage,
  loadTitlePage,
  loadWatchPage,
  loadWatchlistPage,
} from "./lib/route-preload.ts";
import AuthCallback from "./pages/auth/Callback.tsx";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";

// Route-level code splitting keeps the first load small.
const ExplorePage = lazy(loadExplorePage);
const CategoryPage = lazy(loadCategoryPage);
const GenresPage = lazy(loadGenresPage);
const RecentPage = lazy(loadRecentPage);
const WatchlistPage = lazy(loadWatchlistPage);
const ContinuePage = lazy(loadContinuePage);
const HistoryPage = lazy(loadHistoryPage);
const SettingsPage = lazy(loadSettingsPage);
const TitlePage = lazy(loadTitlePage);
const WatchPage = lazy(loadWatchPage);

function PageFallback() {
  return (
    <div className="flex h-[50vh] items-center justify-center">
      <Spinner />
    </div>
  );
}

export default function App() {
  return (
    <DefaultProviders>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route element={<AppLayout />}>
              <Route path="/" element={<Index />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/movies" element={<CategoryPage type="movie" />} />
              <Route path="/series" element={<CategoryPage type="series" />} />
              <Route path="/anime" element={<CategoryPage type="anime" />} />
              <Route path="/genres" element={<GenresPage />} />
              <Route path="/recent" element={<RecentPage />} />
              <Route path="/watchlist" element={<WatchlistPage />} />
              <Route path="/continue" element={<ContinuePage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/title/:id" element={<TitlePage />} />
              <Route path="/watch/:id" element={<WatchPage />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </DefaultProviders>
  );
}
