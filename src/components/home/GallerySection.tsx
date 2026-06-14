/** Gallery Section — grid foto dari Supabase dengan lightbox fullscreen. */
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { supabase, queryCached } from '../../lib/supabase';
import { AnimatedSection } from '../ui/AnimatedSection';

interface GalleryImage {
  id: string;
  title: string;
  image_url: string;
  category: string;
}

export function GallerySection() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [selected, setSelected] = useState<GalleryImage | null>(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    queryCached<GalleryImage>('gallery_images', () =>
      supabase.from('gallery_images').select('*').order('created_at', { ascending: true })
    )
      .then(setImages)
      .catch((err) => console.error('Failed to load gallery images:', err));
  }, []);

  const categories = ['all', ...new Set(images.map((img) => img.category))];
  const filtered = filter === 'all' ? images : images.filter((img) => img.category === filter);

  return (
    <section id="galeri" className="tile-parchment">
      <div className="max-w-grid mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <div className="section-heading">
            <span className="section-badge">Galeri</span>
            <h2>Galeri Kegiatan</h2>
            <p>Dokumentasi kegiatan dan aktivitas peternakan kami</p>
          </div>
        </AnimatedSection>

        {/* Filter chips — Apple configurator-option-chip pattern */}
        <div className="flex items-center justify-center gap-2 mb-10 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-pill text-caption-apple font-medium transition-all duration-200 capitalize active:scale-95 ${
                filter === cat
                  ? 'bg-accent text-white'
                  : 'bg-white text-ink-muted48 hover:text-ink border border-hairline'
              }`}
            >
              {cat === 'all' ? 'Semua' : cat}
            </button>
          ))}
        </div>

        {/* Gallery grid — Apple accessory grid style: square crops, rounded-lg */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((image, index) => (
            <AnimatedSection key={image.id} delay={index * 0.03}>
              <div
                onClick={() => setSelected(image)}
                className="group relative aspect-square rounded-apple-lg overflow-hidden cursor-pointer bg-white"
              >
                <img
                  src={image.image_url}
                  alt={image.title}
                  className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-end">
                  <div className="p-4 w-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">
                    <p className="text-white text-caption-apple font-medium">{image.title}</p>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>

      {/* Lightbox — full black overlay, Apple-style */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="relative max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelected(null)}
                className="absolute -top-12 right-0 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-all active:scale-95"
              >
                <X size={20} />
              </button>
              <img
                src={selected.image_url}
                alt={selected.title}
                className="w-full rounded-apple-lg"
              />
              <p className="text-white/70 text-center mt-4 text-caption-apple">{selected.title}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
