/** Testimoni Section — carousel testimoni pelanggan dari Supabase. */
import { useEffect, useState } from 'react';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase, queryCached } from '../../lib/supabase';
import { AnimatedSection } from '../ui/AnimatedSection';

interface Testimonial {
  id: string;
  name: string;
  role: string;
  content: string;
  rating: number;
  avatar_url: string;
}

export function TestimoniSection() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    queryCached<Testimonial>('testimonials', () =>
      supabase.from('testimonials').select('*').order('created_at', { ascending: true })
    )
      .then(setTestimonials)
      .catch((err) => console.error('Failed to load testimonials:', err));
  }, []);

  const next = () => setCurrent((prev) => (prev + 1) % Math.max(testimonials.length, 1));
  const prev = () => setCurrent((prev) => (prev - 1 + testimonials.length) % Math.max(testimonials.length, 1));

  if (testimonials.length === 0) return null;

  return (
    <section id="testimoni" className="tile-dark bg-red-700">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-1.5 text-caption-apple font-semibold text-white border border-white/40 rounded-pill mb-4">
              Testimoni
            </span>
            <h2 className="text-display-lg text-white mb-3" style={{ fontSize: 'clamp(28px, 5vw, 40px)' }}>
              Apa Kata Pelanggan Kami?
            </h2>
            <p className="text-body-apple text-white/80 max-w-xl mx-auto">
              Kepuasan pelanggan adalah prioritas utama kami
            </p>
          </div>
        </AnimatedSection>

        <div className="max-w-2xl mx-auto relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="text-center"
            >
              <Quote size={36} className="text-white/40 mx-auto mb-6" />

              <p className="text-lead-airy text-white leading-relaxed mb-8" style={{ fontSize: 'clamp(18px, 2.5vw, 24px)' }}>
                "{testimonials[current]?.content}"
              </p>

              <div className="flex items-center justify-center gap-1 mb-6">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={i < (testimonials[current]?.rating ?? 0) ? 'text-amber-400 fill-amber-400' : 'text-white/30'}
                  />
                ))}
              </div>

              <div className="flex items-center justify-center gap-3">
                <div className="w-11 h-11 bg-white rounded-full flex items-center justify-center text-red-700 font-bold text-body-strong shadow-sm">
                  {testimonials[current]?.name.charAt(0)}
                </div>
                <div className="text-left">
                  <p className="text-body-strong text-white">{testimonials[current]?.name}</p>
                  <p className="text-caption-apple text-white/70">{testimonials[current]?.role}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-center gap-5 mt-10">
            <button
              onClick={prev}
              className="w-10 h-10 rounded-full border border-white/40 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-all duration-200 active:scale-95"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="flex items-center gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === current ? 'bg-white w-6' : 'bg-white/30 w-1.5 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={next}
              className="w-10 h-10 rounded-full border border-white/40 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-all duration-200 active:scale-95"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}