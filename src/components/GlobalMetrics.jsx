import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { CraftScatter } from './CraftDecor';

// three.js is only downloaded once the section is close to the viewport
const Globe3D = lazy(() => import('./Globe3D'));

export default function GlobalMetrics() {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const globeScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.96, 1.02, 0.98]);

  // Start loading the 3D globe when the section is within ~150px of the screen
  const globeRef = useRef(null);
  const [loadGlobe, setLoadGlobe] = useState(false);
  const [globeReady, setGlobeReady] = useState(false);
  useEffect(() => {
    const el = globeRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoadGlobe(true);
          io.disconnect();
        }
      },
      { rootMargin: '150px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const metrics = [
    { value: '150+', label: 'ADVERTISERS', color: 'text-[#00C2FF]' },
    { value: '5K+', label: 'PUBLISHERS', color: 'text-[#7C3AED]' },
    { value: '125K+', label: 'LEADS DELIVERED', color: 'text-[#FF1493]' },
    { value: '15+', label: 'COUNTRIES', color: 'text-[#0070F3]' },
    { value: 'Weekly', label: 'PUBLISHER PAYOUTS', color: 'text-[#7C3AED]' },
  ];

  return (
    <section id="global-reach" ref={containerRef} className="pt-6 sm:pt-8 pb-6 sm:pb-8 relative overflow-hidden select-none">
      <CraftScatter
        items={[
          { shape: 'Splat', className: 'top-6 left-[1.5%] w-16', props: { color: '#FF1493' } },
          { shape: 'Squiggle', className: 'bottom-16 left-[1.5%] w-20', props: { color: '#0099FF' } },
          { shape: 'Dots', className: 'top-10 right-[2%] w-14' },
          { shape: 'Sparkle', className: 'top-[48%] right-[2.5%] w-8' },
          { shape: 'Spiral', className: 'top-10 left-[44%] w-12' },
          { shape: 'Star', className: 'bottom-6 right-[5%] w-7', props: { fill: '#FF1493' } },
          { shape: 'Zigzag', className: 'bottom-2 left-[42%] w-24', props: { color: '#FFD600' } },
        ]}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Top Header Row with Rotating Globe Video & Global Opportunities Tag */}
        <div className="global-intro grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-6 lg:gap-12 items-center mb-6">

          {/* Left: Heading & Description */}
          <div className="global-copy relative z-20">
            <h2 className="font-display text-[32px] sm:text-5xl lg:text-[64px] text-black uppercase leading-[1.05] mb-2 sm:mb-4">
              RESULTS THAT <br />
              CROSS <span className="text-[#FF1493]">BORDERS</span>
            </h2>
            <p className="text-gray-700 text-base font-semibold max-w-lg leading-relaxed">
              From Nutra to Finance, we run campaigns for brands in 15+ countries,
              matched with publishers who know their local audience inside out.
            </p>
          </div>

          {/* Right: Rotating Globe Video + Exact Positioned Global Opportunities Tag */}
          <div className="global-visual relative flex items-center justify-center md:justify-end min-w-0">

            <motion.div
              style={{ scale: globeScale }}
              className="global-art relative flex items-center"
            >
              {/* Interactive 3D globe sitting inside the client's paint-splash ring */}
              <div ref={globeRef} className="relative w-[200px] sm:w-[280px] lg:w-[320px] aspect-square shrink-0">
                <img loading="lazy" decoding="async"
                  src="/assets/globe-paint-ring.webp"
                  alt=""
                  aria-hidden="true"
                  // Wide and a little flattened, sitting just below the globe's centre; the top
                  // fades out so the paint shows at the sides and below, like the client artwork
                  style={{
                    WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, #000 24%)',
                    maskImage: 'linear-gradient(to bottom, transparent 0%, #000 24%)',
                  }}
                  className="absolute left-1/2 top-[53%] w-[120%] h-[78%] max-w-none object-fill -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none"
                width="960" height="691" />
                {!globeReady && <div className="globe-poster absolute inset-0 overflow-hidden" aria-hidden="true"><img loading="lazy" decoding="async" src="/assets/globe-poster.webp" alt="" width="512" height="512" className="w-full h-full object-contain" /></div>}
                {loadGlobe && (
                  <Suspense fallback={null}>
                    <Globe3D onReady={() => setGlobeReady(true)} className="absolute inset-0" />
                  </Suspense>
                )}
              </div>

              {/* Tilted Doodle Tag: GLOBAL OPPORTUNITIES (Positioned directly beside globe splatter) */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, x: 20 }}
                whileInView={{ opacity: 1, scale: 1, x: 0 }}
                viewport={{ once: true }}
                animate={{
                  y: [-3, 4, -3],
                  rotate: [0, 1.5, 0],
                }}
                transition={{
                  y: { repeat: Infinity, duration: 4, ease: 'easeInOut' },
                  rotate: { repeat: Infinity, duration: 4, ease: 'easeInOut' },
                }}
                className="relative -ml-4 w-[72px] sm:w-[100px] lg:w-[120px] shrink-0 pointer-events-none select-none z-10"
              >
                <img loading="lazy" decoding="async"
                  src="/assets/global-opportunities-tag.webp"
                  alt="Global Opportunities"
                  className="w-full h-auto object-contain filter"
                width="524" height="476" />
              </motion.div>
            </motion.div>

          </div>

        </div>

        {/* 5 Big Metrics Counter Bar (No divider line, tight spacing matching client design) */}
        <div className="global-stats grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-6">
          {metrics.map((m, idx) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0.7, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              whileHover={{ scale: 1.05, y: -3 }}
              className="flex flex-col items-start text-left p-3 sm:p-2.5 rounded-2xl hover:bg-gray-50/80 transition-all cursor-default"
            >
              <span className={`text-3xl sm:text-4xl lg:text-5xl font-black ${m.color} tracking-tight drop-shadow-sm`}>
                {m.value}
              </span>
              <span className="text-xs sm:text-sm font-black text-gray-800 tracking-normal sm:tracking-wider uppercase mt-0.5 sm:mt-1.5">
                {m.label}
              </span>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
