/** Header navigasi — sticky, transparan saat di atas, solid saat scroll. Responsif + hamburger menu. */
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';

const navLinks = [
  { label: 'Tentang', href: '/#tentang' },
  { label: 'Layanan', href: '/#layanan' },
  { label: 'Testimoni', href: '/#testimoni' },
  { label: 'Galeri', href: '/#galeri' },
  { label: 'Blog', href: '/#blog' },
  { label: 'FAQ', href: '/#faq' },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const handleNavClick = (href: string) => {
    setIsOpen(false);
    setTimeout(() => {
      if (href.startsWith('/#')) {
        const id = href.slice(2);
        if (location.pathname === '/') {
          const el = document.getElementById(id);
          el?.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.location.href = href;
        }
      }
    }, 300);
  };

  return (
    <>
      {/* ─── GLOBAL NAV ─── */}
      <header className="global-nav fixed top-0 left-0 right-0 z-[60] flex items-center justify-center bg-white shadow-sm h-16">
        <div className="w-full max-w-grid mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-full">
          <div className="flex items-center gap-3">
            <img
              src="https://vddynbeaodixkjkyfxyl.supabase.co/storage/v1/object/public/assets/logo%20garuda%20farm.png"
              alt="Garuda Farm Logo"
              className="h-8 w-8 rounded-full object-cover"
            />
            <span className="text-base font-semibold text-gray-900 tracking-tight hidden sm:block">
              Garuda Farm
            </span>
          </div>

          {/* Desktop nav links */}
          <nav className="hidden lg:flex items-center gap-5">
            {navLinks.map((link) => (
              <button
                key={link.href}
                type="button"
                onClick={() => handleNavClick(link.href)}
                className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-200"
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleNavClick('/#kontak')}
              className="hidden lg:inline-flex btn-primary !py-2 !px-5 !text-sm"
            >
              Kontak Kami
            </button>

            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-1 text-gray-600 hover:text-gray-900 transition-colors"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* ─── MOBILE MENU ─── */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop dengan opacity yang sedikit lebih rendah agar kontras dengan menu putih */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[55] bg-black/40"
              onClick={() => setIsOpen(false)}
            />

            {/* Menu panel: Diubah ke bg-white */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="fixed top-16 left-0 right-0 z-[56] bg-white shadow-xl"
            >
              <div className="px-6 py-8 space-y-1 max-w-grid mx-auto">
                {navLinks.map((link, index) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 + 0.1 }}
                  >
                    <button
                      type="button"
                      onClick={() => handleNavClick(link.href)}
                      /* 
                         Perubahan warna teks: 
                         text-white/90 -> text-gray-800
                         border-white/10 -> border-gray-100 
                      */
                      className="block w-full text-left py-4 text-[16px] font-medium text-gray-800 hover:text-black border-b border-gray-100 transition-colors"
                    >
                      {link.label}
                    </button>
                  </motion.div>
                ))}
                
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: navLinks.length * 0.05 + 0.1 }}
                  className="pt-6"
                >
                  <button
                    type="button"
                    onClick={() => handleNavClick('/#kontak')}
                    className="btn-primary w-full justify-center py-3"
                  >
                    Kontak Kami
                  </button>
                </motion.div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}