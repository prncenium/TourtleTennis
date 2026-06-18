import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';

import Navbar         from './components/Navbar.jsx';
import Footer         from './components/Footer.jsx';
import TennisChatbot  from './components/TennisChatbot.jsx';

import Home           from './pages/Home.jsx';
import CourtPage      from './pages/CourtPage.jsx';
import RulesPage      from './pages/RulesPage.jsx';
import ScoringPage    from './pages/ScoringPage.jsx';
import ServePage      from './pages/ServePage.jsx';
import TechniquesPage from './pages/TechniquesPage.jsx';
import VolleysPage    from './pages/VolleysPage.jsx';
import ForehandPage   from './pages/ForehandPage.jsx';
import BackhandPage   from './pages/BackhandPage.jsx';

function AnimatedRoutes() {
  const location = useLocation();

  /* trigger page-enter animation on every route change */
  useEffect(() => {
    document.body.classList.remove('page-enter');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => document.body.classList.add('page-enter'));
    });
  }, [location.pathname]);

  return (
    <Routes location={location}>
      <Route path="/"           element={<Home />} />
      <Route path="/court"      element={<CourtPage />} />
      <Route path="/rules"      element={<RulesPage />} />
      <Route path="/scoring"    element={<ScoringPage />} />
      <Route path="/serve"      element={<ServePage />} />
      <Route path="/techniques" element={<TechniquesPage />} />
      <Route path="/volleys"    element={<VolleysPage />} />
      <Route path="/forehand"   element={<ForehandPage />} />
      <Route path="/backhand"   element={<BackhandPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      {/* Ambient background orbs */}
      <div className="orb orb-1" aria-hidden="true" />
      <div className="orb orb-2" aria-hidden="true" />
      <div className="orb orb-3" aria-hidden="true" />

      <Navbar />

      <main>
        <AnimatedRoutes />
      </main>

      <Footer />

      <TennisChatbot />
    </BrowserRouter>
  );
}
