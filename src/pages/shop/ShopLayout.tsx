import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User, ArrowLeft, ChevronDown, ShoppingBag } from 'lucide-react';
import { useShopAuth } from '../../contexts/ShopAuthContext';
import { useCart } from '../../contexts/CartContext';
import { CartDrawer } from '../../components/shop/CartDrawer';

const shopNavLinks = [
  { label: 'Company Profile', href: '/' },
  { label: 'Katalog Qurban', href: '/shop/qurban' },
  { label: 'Katalog Aqiqah', href: '/shop/aqiqah' },
];

export function ShopLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Use real Supabase Auth
  const { user, profile, signOut, loading } = useShopAuth();

  // Cart
  const { toggleCart, totalItems } = useCart();

  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

  const handleLogout = async () => {
    try {
      await signOut();
      setUserMenuOpen(false);
      navigate('/shop');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-canvas-parchment">
      {/* ─── SHOP HEADER ─── */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-hairline-soft">
        <div className="max-w-grid mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left: Back + Logo */}
            <div className="flex items-center gap-4">
              <Link to="/shop" className="flex items-center gap-3">
                <img
                  src="https://vddynbeaodixkjkyfxyl.supabase.co/storage/v1/object/public/assets/logo%20garuda%20farm.png"
                  alt="Garuda Farm"
                  className="h-8 w-8 rounded-full object-cover"
                />
                <div className="hidden sm:block">
                  <span className="text-base font-semibold text-ink tracking-tight">Garuda Farm</span>
                  <span className="text-xs text-accent font-medium ml-2 bg-accent/5 px-2 py-0.5 rounded-pill">Shop</span>
                </div>
              </Link>
            </div>

            {/* Center: Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {shopNavLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`px-4 py-2 rounded-pill text-sm font-medium transition-all duration-200 ${isActive(link.href)
                      ? 'bg-accent/10 text-accent'
                      : 'text-ink-muted80 hover:text-ink hover:bg-black/[0.03]'
                    }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right: Actions */}
            <div className="flex items-center gap-2">
              {/* Cart */}
              <button
                type="button"
                onClick={toggleCart}
                className="relative p-2 rounded-full hover:bg-black/[0.03] transition-colors"
                title="Keranjang"
              >
                <ShoppingBag size={20} className="text-ink" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-accent text-white text-[10px] font-semibold flex items-center justify-center leading-none">
                    {totalItems > 99 ? '99+' : totalItems}
                  </span>
                )}
              </button>

              {/* User */}
              {loading ? (
                <div className="w-8 h-8 rounded-full bg-canvas-parchment animate-pulse" />
              ) : user ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-pill hover:bg-black/[0.03] transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                      <User size={16} className="text-accent" />
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-ink max-w-[120px] truncate">
                      {displayName}
                    </span>
                    <ChevronDown size={14} className="text-ink-muted48" />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-2 w-56 bg-white rounded-apple-lg shadow-lg border border-hairline-soft overflow-hidden"
                      >
                        <div className="px-4 py-3 border-b border-hairline-soft">
                          <p className="text-sm font-semibold text-ink truncate">{displayName}</p>
                          <p className="text-xs text-ink-muted48 truncate">{user.email}</p>
                        </div>
                        <Link
                          to="/shop/profile"
                          onClick={() => setUserMenuOpen(false)}
                          className="block px-4 py-3 text-sm text-ink hover:bg-canvas-parchment transition-colors"
                        >
                          Profil Saya
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-3 text-sm text-accent hover:bg-accent/5 transition-colors border-t border-hairline-soft"
                        >
                          Keluar
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/shop/login"
                    className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-ink hover:text-accent transition-colors"
                  >
                    Masuk
                  </Link>
                  <Link
                    to="/shop/register"
                    className="btn-primary !py-2 !px-5 !text-sm"
                  >
                    Daftar
                  </Link>
                </div>
              )}

              {/* Mobile hamburger */}
              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden p-2 text-ink hover:text-accent transition-colors"
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ─── MOBILE MENU ─── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/30"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="fixed top-16 left-0 right-0 z-50 bg-white shadow-xl border-t border-hairline-soft"
            >
              <div className="px-6 py-6 space-y-2">
                {shopNavLinks.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-4 py-3 rounded-apple-sm text-base font-medium transition-colors ${isActive(link.href)
                        ? 'bg-accent/10 text-accent'
                        : 'text-ink hover:bg-canvas-parchment'
                      }`}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="pt-4 border-t border-hairline-soft">
                  {!user && (
                    <div className="flex gap-3">
                      <Link
                        to="/shop/login"
                        onClick={() => setMobileOpen(false)}
                        className="flex-1 btn-secondary text-center !py-2.5 !text-sm"
                      >
                        Masuk
                      </Link>
                      <Link
                        to="/shop/register"
                        onClick={() => setMobileOpen(false)}
                        className="flex-1 btn-primary text-center !py-2.5 !text-sm"
                      >
                        Daftar
                      </Link>
                    </div>
                  )}
                  {user && (
                    <div className="space-y-2">
                      <Link
                        to="/shop/profile"
                        onClick={() => setMobileOpen(false)}
                        className="block px-4 py-3 rounded-apple-sm text-base font-medium text-ink hover:bg-canvas-parchment transition-colors"
                      >
                        Profil Saya
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          handleLogout();
                          setMobileOpen(false);
                        }}
                        className="block w-full text-left px-4 py-3 rounded-apple-sm text-base font-medium text-accent hover:bg-accent/5 transition-colors"
                      >
                        Keluar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ─── CART DRAWER ─── */}
      <CartDrawer />

      {/* ─── PAGE CONTENT ─── */}
      <main className="min-h-[calc(100vh-200px)]">
        <Outlet />
      </main>

      {/* ─── SHOP FOOTER ─── */}
      <footer className="bg-white border-t border-hairline-soft">
        <div className="max-w-grid mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img
                  src="https://vddynbeaodixkjkyfxyl.supabase.co/storage/v1/object/public/assets/logo%20garuda%20farm.png"
                  alt="Garuda Farm"
                  className="h-10 w-10 rounded-full object-cover"
                />
                <div>
                  <h3 className="text-base font-semibold text-ink">Garuda Farm</h3>
                  <p className="text-xs text-ink-muted48">Sejak 2012</p>
                </div>
              </div>
              <p className="text-sm text-ink-muted48 leading-relaxed">
                Pusat penyedia hewan ternak terpercaya untuk kebutuhan Qurban, Aqiqah, dan konsumsi harian.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-ink mb-4">Katalog</h4>
              <ul className="space-y-2">
                <li>
                  <Link to="/shop/qurban" className="text-sm text-ink-muted48 hover:text-accent transition-colors">
                    Hewan Qurban
                  </Link>
                </li>
                <li>
                  <Link to="/shop/aqiqah" className="text-sm text-ink-muted48 hover:text-accent transition-colors">
                    Hewan Aqiqah
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-ink mb-4">Bantuan</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="https://wa.me/6281398208411"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-ink-muted48 hover:text-accent transition-colors"
                  >
                    Hubungi via WhatsApp
                  </a>
                </li>
                <li>
                  <Link to="/" className="text-sm text-ink-muted48 hover:text-accent transition-colors">
                    Kembali ke Beranda
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-hairline-soft text-center">
            <p className="text-xs text-ink-muted48">
              © {new Date().getFullYear()} Garuda Farm. Semua hak dilindungi.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
