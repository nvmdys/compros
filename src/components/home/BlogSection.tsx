/** Blog Section — carousel artikel blog terbaru dari Supabase. */
import { useEffect, useState } from 'react';
import { Calendar, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase, queryCached } from '../../lib/supabase';
import { AnimatedSection } from '../ui/AnimatedSection';

interface Blog {
  id: string;
  title: string;
  excerpt: string;
  image_url: string;
  created_at: string;
  external_link?: string;
}

export function BlogSection() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [current, setCurrent] = useState(0);

  const itemsPerPage = 3;

  useEffect(() => {
    queryCached<Blog>('blogs', () =>
      supabase
        .from('blogs')
        .select('id, title, excerpt, image_url, created_at, external_link')
        .eq('published', true)
        .order('created_at', { ascending: false })
    )
      .then(setBlogs)
      .catch((err) => console.error('Failed to load blogs:', err));
  }, []);

  const totalSlides = Math.ceil(blogs.length / itemsPerPage);

  const next = () => setCurrent((prev) => (prev + 1) % totalSlides);
  const prev = () => setCurrent((prev) => (prev - 1 + totalSlides) % totalSlides);

  if (blogs.length === 0) return null;

  const startIndex = current * itemsPerPage;
  const visibleBlogs = blogs.slice(startIndex, startIndex + itemsPerPage);

  return (
    <section id="blog" className="tile-light">
      <div className="max-w-grid mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <div className="section-heading">
            <span className="section-badge">Blog</span>
            <h2>Artikel Terbaru</h2>
            <p>Informasi dan tips seputar peternakan, qurban, dan aqiqah</p>
          </div>
        </AnimatedSection>

        {/* Blog cards — Apple store utility-card style */}
        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className={`grid gap-6 ${
                visibleBlogs.length === 1
                  ? 'grid-cols-1 max-w-md mx-auto'
                  : visibleBlogs.length === 2
                  ? 'grid-cols-1 md:grid-cols-2 max-w-3xl mx-auto'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {visibleBlogs.map((blog) => (
                <article
                  key={blog.id}
                  className="utility-card group overflow-hidden flex flex-col h-full"
                >
                  {/* Image — Apple-style inner rounded */}
                  <div className="relative overflow-hidden rounded-apple-sm mb-4 aspect-[16/10]">
                    <img
                      src={blog.image_url}
                      alt={blog.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                    />
                  </div>

                  <div className="flex flex-col flex-grow">
                    {/* Date — caption, muted */}
                    <div className="flex items-center gap-2 text-ink-muted48 text-fine-print mb-3">
                      <Calendar size={12} />
                      <span>
                        {new Date(blog.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    {/* Title — body-strong */}
                    <h3 className="text-body-strong text-ink mb-2 line-clamp-2 group-hover:text-accent transition-colors duration-200">
                      {blog.title}
                    </h3>

                    {/* Excerpt — caption */}
                    <p className="text-caption-apple text-ink-muted48 leading-relaxed line-clamp-3 mb-5 flex-grow">
                      {blog.excerpt}
                    </p>

                    {/* CTA — text-link */}
                    <a
                      href={blog.external_link || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link inline-flex items-center gap-2 text-caption-apple font-semibold group/link w-fit"
                    >
                      Baca Selengkapnya
                      <ArrowRight
                        size={14}
                        className="transition-transform duration-200 group-hover/link:translate-x-1"
                      />
                    </a>
                  </div>
                </article>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Navigation — minimal dots + arrows */}
          {totalSlides > 1 && (
            <div className="flex items-center justify-center gap-5 mt-10">
              <button
                onClick={prev}
                className="w-10 h-10 rounded-full border border-hairline flex items-center justify-center text-ink-muted48 hover:text-ink hover:border-ink/30 transition-all duration-200 active:scale-95"
              >
                <ChevronLeft size={18} />
              </button>
              <div className="flex items-center gap-2">
                {Array.from({ length: totalSlides }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrent(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      current === i ? 'bg-accent w-6' : 'bg-hairline w-1.5 hover:bg-ink-muted48'
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={next}
                className="w-10 h-10 rounded-full border border-hairline flex items-center justify-center text-ink-muted48 hover:text-ink hover:border-ink/30 transition-all duration-200 active:scale-95"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}