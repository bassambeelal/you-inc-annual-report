import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Masthead from "./components/Masthead";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Meeting from "./pages/Meeting";
import ReportPage from "./pages/Report";
import NotFound from "./pages/NotFound";

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Masthead />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/meeting" element={<Meeting />} />
          <Route path="/r/:slug" element={<ReportPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
