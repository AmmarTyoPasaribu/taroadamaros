/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, BarChart3 } from 'lucide-react';
import { CAROUSEL_SLIDES } from '../data';

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = slide left (next), -1 = slide right (prev)

  const prevSlide = () => {
    setDirection(-1);
    setCurrent((prev) => (prev === 0 ? CAROUSEL_SLIDES.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setDirection(1);
    setCurrent((prev) => (prev === CAROUSEL_SLIDES.length - 1 ? 0 : prev + 1));
  };

  const selectSlide = (idx: number) => {
    setDirection(idx > current ? 1 : -1);
    setCurrent(idx);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Slide animation variants
  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? '100%' : '-100%',
      opacity: 1,
    }),
    center: {
      x: '0%',
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? '-100%' : '100%',
      opacity: 1,
    }),
  };

  return (
    <div className="relative h-[500px] bg-slate-900 overflow-hidden" id="hero-carousel-root">
      {/* Background Images with Slide to Left transition */}
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={current}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { duration: 0.9, ease: [0.25, 1, 0.5, 1] },
            opacity: { duration: 0.9, ease: 'easeInOut' },
          }}
          className="absolute inset-0 w-full h-full"
        >
          <img src={CAROUSEL_SLIDES[current].image} alt="Taroada Landscape" className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
        </motion.div>
      </AnimatePresence>

      {/* Dim Overlay */}
      <div className="absolute inset-0 bg-linear-to-b from-gov-blue-900/60 via-slate-950/70 to-gov-blue-950/80 z-10" />

      {/* Center Slogan Content */}
      <div className="absolute inset-0 flex flex-col justify-center items-center text-center px-4 sm:px-6 lg:px-8 z-20" id="hero-content">
        <div className="max-w-4xl mx-auto space-y-4">
          {/* Desa Cantik Premium Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 bg-amber-400 text-gov-blue-950 px-3.5 py-1 rounded-full text-xs font-bold tracking-wider uppercase shadow-md select-none"
            id="desa-cantik-badge"
          >
            <BarChart3 className="w-3.5 h-3.5 fill-gov-blue-950" />
            Desa Cinta Statistik (DESA CANTIK)
          </motion.div>

          {/* Core Slogans requested */}
          <div className="space-y-2">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="text-sm sm:text-base md:text-lg font-semibold text-amber-300 tracking-wide uppercase font-sans drop-shadow-md"
            >
              Selamat Datang di Website Desa Cantik
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8, duration: 0.7 }}
              className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-none uppercase drop-shadow-lg font-sans"
            >
              Kelurahan Taroada
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
              className="text-base sm:text-lg text-slate-200 tracking-wide font-medium font-sans flex items-center justify-center gap-2"
            >
              <span>Kecamatan Turikale</span>
              <span className="text-amber-400">•</span>
              <span className="text-slate-300">Kabupaten Maros</span>
            </motion.p>
          </div>

          {/* Background Slide Description */}
          <motion.p
            key={`desc-${current}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.9 }}
            transition={{ duration: 0.6 }}
            className="text-[11px] sm:text-xs text-slate-300 max-w-lg mx-auto italic font-medium drop-shadow-sm px-4 py-1.5 border-l border-r border-slate-500/30 line-clamp-1"
          >
            "{CAROUSEL_SLIDES[current].overlayText}"
          </motion.p>
        </div>
      </div>

      {/* Manual Arrow Controls */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/30 hover:bg-black/60 text-white transition-all duration-200 z-30 cursor-pointer hidden sm:block"
        aria-label="Previous Slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/30 hover:bg-black/60 text-white transition-all duration-200 z-30 cursor-pointer hidden sm:block"
        aria-label="Next Slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Bullet Slide Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-30" id="carousel-bullets">
        {CAROUSEL_SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => selectSlide(idx)}
            className={`w-3 h-3 rounded-full transition-all cursor-pointer ${
              current === idx ? 'bg-amber-400 w-8 shadow-sm' : 'bg-white/40'
            }`}
            aria-label={`Slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
