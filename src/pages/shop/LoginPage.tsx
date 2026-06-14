import { useState, useEffect, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import { useShopAuth } from '../../contexts/ShopAuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export function LoginPage() {
  const navigate = useNavigate();
  const { signIn, user } = useShopAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useDocumentTitle('Masuk');

  // If already logged in, redirect (via useEffect to avoid side-effects during render)
  useEffect(() => {
    if (user) {
      navigate('/shop', { replace: true });
    }
  }, [user, navigate]);

  if (user) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signIn(email, password);
      navigate('/shop');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan';
      if (message.includes('Invalid login credentials')) {
        setError('Email atau password salah. Silakan coba lagi.');
      } else if (message.includes('Email not confirmed')) {
        setError('Email belum diverifikasi. Silakan cek inbox email Anda.');
      } else {
        setError(message);
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Card */}
        <div className="bg-white rounded-apple-lg shadow-sm border border-hairline-soft p-8 sm:p-10">
          {/* Header */}
          <div className="text-center mb-8">
            <Link to="/shop" className="inline-block mb-6">
              <img
                src="https://vddynbeaodixkjkyfxyl.supabase.co/storage/v1/object/public/assets/logo%20garuda%20farm.png"
                alt="Garuda Farm"
                className="h-14 w-14 rounded-full object-cover mx-auto shadow-product"
              />
            </Link>
            <h1 className="text-2xl font-semibold text-ink tracking-tight mb-2">
              Masuk ke Akun
            </h1>
            <p className="text-sm text-ink-muted48">
              Login untuk mengakses katalog dan fitur pemesanan.
            </p>
          </div>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-6 p-3 rounded-apple-sm bg-accent/5 border border-accent/15 text-accent text-sm"
            >
              {error}
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-ink mb-2">
                Email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted48" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-ink text-sm placeholder:text-ink-muted48/50 focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-ink mb-2">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted48" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  required
                  minLength={6}
                  className="w-full pl-11 pr-12 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-ink text-sm placeholder:text-ink-muted48/50 focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-muted48 hover:text-ink transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-hairline text-accent focus:ring-accent/30"
                />
                <span className="text-xs text-ink-muted48">Ingat saya</span>
              </label>
              <a
                href="https://wa.me/628139208411"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-accent hover:text-accent-hover transition-colors"
              >
                Lupa password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full !py-3 !text-sm justify-center disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Memproses...
                </span>
              ) : (
                'Masuk'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-8 flex items-center gap-4">
            <div className="flex-1 h-px bg-hairline-soft" />
            <span className="text-xs text-ink-muted48">atau</span>
            <div className="flex-1 h-px bg-hairline-soft" />
          </div>

          {/* Register link */}
          <p className="text-center text-sm text-ink-muted48">
            Belum punya akun?{' '}
            <Link to="/shop/register" className="text-accent font-medium hover:text-accent-hover transition-colors">
              Daftar sekarang
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-ink-muted48 mt-6">
          © {new Date().getFullYear()} Garuda Farm
        </p>
      </motion.div>
    </div>
  );
}
