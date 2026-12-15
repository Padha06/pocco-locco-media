import React, { lazy, Suspense, useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import HowWeMakeItLoco from './components/HowWeMakeItLoco';
import GlobalMetrics from './components/GlobalMetrics';
import AboutSection from './components/AboutSection';
import VerticalsAndPartners from './components/VerticalsAndPartners';
import ContactAndCta from './components/ContactAndCta';
const AdvertisersPage = lazy(() => import('./pages/AdvertisersPage'));
const PublishersPage = lazy(() => import('./pages/PublishersPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const TeamPage = lazy(() => import('./pages/TeamPage'));
const JobsPage = lazy(() => import('./pages/JobsPage'));
const CaseStudiesPage = lazy(() => import('./pages/CaseStudiesPage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
import { useLocation } from './router';

function HomePage() {
  useEffect(() => {
    document.title = 'Pocco Locco Media | Brands G Crazy - Performance Marketing Network';
  }, []);

  return (
    <>
      <Hero />
      <HowWeMakeItLoco />
      <GlobalMetrics />
      <AboutSection />
      <VerticalsAndPartners />
      <ContactAndCta />
    </>
  );
}

const PAGES = {
  '/advertisers': AdvertisersPage,
  '/case-studies': CaseStudiesPage,
  '/advertisers/onboarding': OnboardingPage,
  '/publishers/onboarding': OnboardingPage,
  '/publishers': PublishersPage,
  '/about': AboutPage,
  '/team': TeamPage,
  '/jobs': JobsPage,
};

export default function App() {
  const { path } = useLocation();
  const Page = PAGES[path.replace(/\/+$/, '')] || HomePage;

  return (
    <MotionConfig reducedMotion="user"><div className="min-h-screen bg-paper text-gray-900 selection:bg-[#FF1B7A] selection:text-white relative">
      <Navbar path={path} />
      <main key={path}>
        <Suspense fallback={<div role="status" className="min-h-[50vh] pt-32 text-center">Loading page…</div>}><Page /></Suspense>
      </main>
    </div></MotionConfig>
  );
}
