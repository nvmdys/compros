/** FAQ Section — akordeon FAQ dari Supabase, hanya 1 terbuka dalam satu waktu. */
import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase, queryCached } from '../../lib/supabase';
import { AnimatedSection } from '../ui/AnimatedSection';

interface FAQ {
  id: string;
  question: string;
  answer: string;
}

export function FAQSection() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    queryCached<FAQ>('faqs', () =>
      supabase.from('faqs').select('*').order('sort_order', { ascending: true })
    )
      .then(setFaqs)
      .catch((err) => console.error('Failed to load FAQs:', err));
  }, []);

  return (
    <section id="faq" className="tile-dark-2 bg-red-700">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-1.5 text-caption-apple font-semibold text-white border border-white/40 rounded-pill mb-4">
              FAQ
            </span>
            <h2 className="text-display-lg text-white mb-3" style={{ fontSize: 'clamp(28px, 5vw, 40px)' }}>
              Pertanyaan Umum
            </h2>
            <p className="text-body-apple text-white/80">
              Jawaban untuk pertanyaan yang sering diajukan
            </p>
          </div>
        </AnimatedSection>

        {/* FAQ Accordion */}
        <div className="space-y-0">
          {faqs.map((faq, index) => (
            <AnimatedSection key={faq.id} delay={index * 0.04}>
              <div className="border-t border-white/30">
                <button
                  onClick={() => setOpenId(openId === faq.id ? null : faq.id)}
                  className="w-full flex items-center justify-between py-5 text-left group"
                >
                  <span className="text-body-strong text-white pr-6 transition-colors font-medium">
                    {faq.question}
                  </span>
                  <motion.div
                    animate={{ rotate: openId === faq.id ? 180 : 0 }}
                    transition={{ duration: 0.25 }}
                    className="shrink-0"
                  >
                    <ChevronDown size={18} className="text-white/80" />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {openId === faq.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 text-body-apple text-white/90 leading-relaxed pr-10">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </AnimatedSection>
          ))}
          {/* Bottom border */}
          {faqs.length > 0 && <div className="border-t border-white/30" />}
        </div>
      </div>
    </section>
  );
}