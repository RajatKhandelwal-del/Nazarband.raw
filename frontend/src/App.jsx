import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Contact from "./pages/Contact";
import Services from "./pages/Services";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./lib/AuthContext";
// v2 — Iconi-style redesign (see BLUEPRINT-iconi-v2.md at the repo root)
import V2Home from "./v2/pages/V2Home";
import V2Gallery from "./v2/pages/V2Gallery";
import V2Contact from "./v2/pages/V2Contact";
import { V2Portfolio, V2PortfolioSingle } from "./v2/pages/V2Portfolio";
import { V2Services, V2ServiceSingle } from "./v2/pages/V2Services";
import { V2Workshops, V2WorkshopSingle } from "./v2/pages/V2Workshops";
import { V2About, V2Process } from "./v2/pages/V2About";
import { V2Blog, V2Post } from "./v2/pages/V2Blog";
import { V2Pricing, V2Testimonials, V2Faqs, V2NotFound } from "./v2/pages/V2Misc";
import V2AdminLogin, { V2AdminGuard } from "./v2/admin/AdminLogin";
import V2AdminDashboard from "./v2/admin/AdminDashboard";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing/>} />
          <Route path="/contact" element={<Contact/>} />
          <Route path="/services" element={<Services/>} />
          <Route path="/v2" element={<V2Home/>} />
          <Route path="/v2/gallery" element={<V2Gallery/>} />
          <Route path="/v2/contact" element={<V2Contact/>} />
          <Route path="/v2/portfolio" element={<V2Portfolio/>} />
          <Route path="/v2/portfolio/:slug" element={<V2PortfolioSingle/>} />
          <Route path="/v2/services" element={<V2Services/>} />
          <Route path="/v2/services/:slug" element={<V2ServiceSingle/>} />
          <Route path="/v2/workshops" element={<V2Workshops/>} />
          <Route path="/v2/workshops/:slug" element={<V2WorkshopSingle/>} />
          <Route path="/v2/about" element={<V2About/>} />
          <Route path="/v2/process" element={<V2Process/>} />
          <Route path="/v2/blog" element={<V2Blog/>} />
          <Route path="/v2/blog/:slug" element={<V2Post/>} />
          <Route path="/v2/pricing" element={<V2Pricing/>} />
          <Route path="/v2/testimonials" element={<V2Testimonials/>} />
          <Route path="/v2/faqs" element={<V2Faqs/>} />
          <Route path="/v2/admin/login" element={<V2AdminLogin/>} />
          <Route
            path="/v2/admin"
            element={
              <V2AdminGuard>
                <V2AdminDashboard/>
              </V2AdminGuard>
            }
          />
          <Route path="/v2/*" element={<V2NotFound/>} />
          <Route path="/admin/login" element={<AdminLogin/>} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminDashboard/>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App
