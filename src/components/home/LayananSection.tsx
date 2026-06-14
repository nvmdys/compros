/** Layanan Section — daftar layanan dinamis dari tabel `services` di Supabase. */
import { useEffect, useState } from 'react';
import { supabase, queryCached } from '../../lib/supabase';
import { AnimatedSection } from '../ui/AnimatedSection';

interface Service {
  id: string;
  title: string;
  description: string;
  image_url: string;
}

export function LayananSection() {
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    queryCached<Service>('services', () =>
      supabase.from('services').select('*').order('created_at', { ascending: true })
    )
      .then(setServices)
      .catch((err) => console.error('Failed to load services:', err));
  }, []);

  return (
    <section id="layanan" className="tile-light">
      <div className="max-w-grid mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <div className="section-heading">
            <span className="section-badge">Layanan Kami</span>
            <h2>Layanan Unggulan</h2>
            <p>Pelayanan terbaik untuk kebutuhan ibadah Anda</p>
          </div>
        </AnimatedSection>

        {/* Apple-style utility-card grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((service, index) => (
            <AnimatedSection key={service.id} delay={index * 0.1}>
              <div className="utility-card group overflow-hidden h-full flex flex-col">
                {/* Image with Apple-style rounded-sm inner radius */}
                <div className="relative overflow-hidden rounded-apple-sm mb-5 aspect-[16/10]">
                  <img
                    src={service.image_url}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                  />
                </div>

                {/* Content — body-strong title, body description, text-link CTA */}
                <div className="flex flex-col flex-grow">
                  <h3 className="text-display-md text-ink mb-3" style={{ fontSize: 'clamp(21px, 3vw, 28px)' }}>
                    {service.title}
                  </h3>
                  <p className="text-body-apple text-ink-muted48 leading-relaxed mb-5 flex-grow">
                    {service.description}
                  </p>
                </div>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}
