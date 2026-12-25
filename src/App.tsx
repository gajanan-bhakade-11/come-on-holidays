import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { SiteProvider } from "@/context/SiteContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { TravelAssistant } from "@/components/TravelAssistant";
import { HomePage } from "@/pages/HomePage";
import { ToursPage } from "@/pages/ToursPage";
import { TourDetailPage } from "@/pages/TourDetailPage";
import { DestinationDetailPage } from "@/pages/DestinationDetailPage";
import { AboutPage } from "@/pages/AboutPage";
import { CustomHolidaysPage } from "@/pages/CustomHolidaysPage";
import { GroupToursPage } from "@/pages/GroupToursPage";
import { ContactPage } from "@/pages/ContactPage";
import { LegalPage } from "@/pages/LegalPage";

const AdminPage = lazy(() => import("@/pages/admin/AdminPage").then((m) => ({ default: m.AdminPage })));
const BudgetPlannerPage = lazy(() =>
  import("@/pages/BudgetPlannerPage").then((m) => ({ default: m.BudgetPlannerPage }))
);
const DestinationExplorerPage = lazy(() =>
  import("@/pages/DestinationExplorerPage").then((m) => ({ default: m.DestinationExplorerPage }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <TravelAssistant />
    </div>
  );
}

function AdminLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0A2E6D]">
      <Loader2 className="h-8 w-8 animate-spin text-[#02a8fc]" />
    </div>
  );
}

export function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={<AdminLoader />}>
                <AdminPage />
              </Suspense>
            }
          />
          <Route
            path="/admin"
            element={
              <Suspense fallback={<AdminLoader />}>
                <AdminPage />
              </Suspense>
            }
          />

          <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
          <Route path="/tours" element={<PublicLayout><ToursPage /></PublicLayout>} />
          <Route path="/tours/:slug" element={<PublicLayout><TourDetailPage /></PublicLayout>} />
          <Route path="/destinations/:slug" element={<PublicLayout><DestinationDetailPage /></PublicLayout>} />
          <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
          <Route
            path="/budget-planner"
            element={
              <PublicLayout>
                <Suspense fallback={<div className="flex min-h-[70vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[#02a8fc]" /></div>}>
                  <BudgetPlannerPage />
                </Suspense>
              </PublicLayout>
            }
          />
          <Route
            path="/explorer"
            element={
              <PublicLayout>
                <Suspense fallback={<div className="flex min-h-[70vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[#02a8fc]" /></div>}>
                  <DestinationExplorerPage />
                </Suspense>
              </PublicLayout>
            }
          />
          <Route path="/custom-holidays" element={<PublicLayout><CustomHolidaysPage /></PublicLayout>} />
          <Route path="/group-tours" element={<PublicLayout><GroupToursPage /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />
          <Route path="/privacy-policy" element={<PublicLayout><LegalPage type="privacy" /></PublicLayout>} />
          <Route path="/terms" element={<PublicLayout><LegalPage type="terms" /></PublicLayout>} />
          <Route path="*" element={<PublicLayout><HomePage /></PublicLayout>} />
        </Routes>
      </BrowserRouter>
    </SiteProvider>
  );
}

export default App;
