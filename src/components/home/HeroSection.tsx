/** Hero Section — full-viewport pembuka dengan CTA ke katalog qurban & aqiqah. */
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronDown, ArrowRight } from 'lucide-react';

export function HeroSection() {
  return (
    <section
      id="tentang"
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{ backgroundColor: '#1d1d1f' }}
    >
      {/* Background photography (Apple-style: photo recedes, product speaks) */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://vddynbeaodixkjkyfxyl.supabase.co/storage/v1/object/public/assets/background%20herosection.png')",
          opacity: 0.35,
        }}
      />
      {/* Subtle bottom gradient for text readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#1d1d1f] via-transparent to-transparent" />

      <div className="relative z-10 w-full max-w-content mx-auto px-4 sm:px-6 lg:px-8 pt-40 pb-32">
        <div className="text-center">
          {/* Tagline badge — small, quiet, confidence */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="inline-block px-4 py-1.5 text-caption-apple font-semibold text-white/70 border border-white/20 rounded-pill mb-8">
              Sejak 2012
            </span>
          </motion.div>

          {/* Hero headline — the signature "Apple tight" feel */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-hero-display text-white mb-6"
            style={{ fontSize: 'clamp(34px, 6vw, 56px)' }}
          >
            Garuda Farm.
          </motion.h1>

          {/* One-line tagline — lead weight */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-lead-airy text-white/60 max-w-2xl mx-auto mb-4"
            style={{ fontSize: 'clamp(18px, 3vw, 24px)' }}
          >
            Peternakan Berkualitas untuk Keluarga Indonesia.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="text-body-apple text-white/40 max-w-xl mx-auto mb-10"
          >
            Pusat penyedia hewan ternak terpercaya untuk kebutuhan Qurban, Aqiqah, dan konsumsi harian.
          </motion.p>

          {/* Single CTA — "Pesan Sekarang" linking to e-commerce */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="flex items-center justify-center"
          >
            <Link
              to="/shop"
              className="btn-store-hero group inline-flex items-center gap-3"
            >
              Pesan Sekarang
              <ArrowRight size={18} className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Floating chevron — Apple-style scroll hint */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10"
      >
        <a href="#keunggulan" className="text-white/30 hover:text-white/60 transition-colors">
          <ChevronDown size={28} />
        </a>
      </motion.div>
    </section>
  );
}
