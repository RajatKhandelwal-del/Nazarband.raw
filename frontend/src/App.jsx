import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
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
          <Route path="/" element={<V2Home/>} />
          <Route path="/gallery" element={<V2Gallery/>} />
          <Route path="/contact" element={<V2Contact/>} />
          <Route path="/portfolio" element={<V2Portfolio/>} />
          <Route path="/portfolio/:slug" element={<V2PortfolioSingle/>} />
          <Route path="/services" element={<V2Services/>} />
          <Route path="/services/:slug" element={<V2ServiceSingle/>} />
          <Route path="/workshops" element={<V2Workshops/>} />
          <Route path="/workshops/:slug" element={<V2WorkshopSingle/>} />
          <Route path="/about" element={<V2About/>} />
          <Route path="/process" element={<V2Process/>} />
          <Route path="/blog" element={<V2Blog/>} />
          <Route path="/blog/:slug" element={<V2Post/>} />
          <Route path="/pricing" element={<V2Pricing/>} />
          <Route path="/testimonials" element={<V2Testimonials/>} />
          <Route path="/faqs" element={<V2Faqs/>} />
          <Route path="/admin/login" element={<V2AdminLogin/>} />
          <Route
            path="/admin"
            element={
              <V2AdminGuard>
                <V2AdminDashboard/>
              </V2AdminGuard>
            }
          />
          <Route path="/v2" element={<Navigate to="/" replace />} />
          <Route path="/v2/*" element={<V2LegacyRedirect/>} />
          <Route path="*" element={<V2NotFound/>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

function V2LegacyRedirect() {
  const destination = window.location.pathname.replace(/^\/v2(?=\/|$)/, "") || "/"
  return <Navigate to={`${destination}${window.location.search}${window.location.hash}`} replace />
}

export default App
