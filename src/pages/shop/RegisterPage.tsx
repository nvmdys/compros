import { useState, useEffect, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, Phone, CheckCircle } from 'lucide-react';
import { useShopAuth } from '../../contexts/ShopAuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export function RegisterPage() {
  const navigate = useNavigate();
  const { signUp, user } = useShopAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useDocumentTitle('Daftar Akun');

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

    if (password !== confirmPassword) {
      setError('Password dan konfirmasi password tidak cocok.');
      return;
    }

    if (password.length < 8) {
      setError('Password minimal 8 karakter dengan kombinasi huruf dan angka.');
      return;
    }

    // Check password complexity
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    if (!hasLetter || !hasNumber) {
      setError('Password harus mengandung minimal 1 huruf dan 1 angka.');
      return;
    }

    setLoading(true);

    try {
      await signUp(email, password, name, phone);
      setSuccess(true);
      // Auto-redirect after 2 seconds if auto-confirm is on
      setTimeout(() => {
        navigate('/shop');
      }, 2000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan';
      if (message.includes('already registered')) {
        setError('Email sudah terdaftar. Silakan login atau gunakan email lain.');
      } else {
        setError(message);
      }
    }
    setLoading(false);
  };

  // Success state
  if (success) {
    return (
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <div className="bg-white rounded-apple-lg shadow-sm border border-hairline-soft p-8 sm:p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-5">
              <CheckCircle size={32} className="text-green-500" />
            </div>
            <h2 className="text-xl font-semibold text-ink mb-3">
              Pendaftaran Berhasil!
            </h2>
            <p className="text-sm text-ink-muted48 mb-6 leading-relaxed">
              Akun Anda telah berhasil dibuat. Anda akan dialihkan ke halaman toko dalam beberapa detik...
            </p>
            <Link
              to="/shop"
              className="btn-primary !py-3 !px-8 !text-sm"
            >
              Mulai Belanja
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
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
              Daftar Akun
            </h1>
            <p className="text-sm text-ink-muted48">
              Buat akun untuk mulai memesan hewan Qurban & Aqiqah.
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
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="register-name" className="block text-sm font-medium text-ink mb-2">
                Nama Lengkap
              </label>
              <div className="relative">
                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted48" />
                <input
                  id="register-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-ink text-sm placeholder:text-ink-muted48/50 focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="register-email" className="block text-sm font-medium text-ink mb-2">
                Email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted48" />
                <input
                  id="register-email"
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
              <label htmlFor="register-phone" className="block text-sm font-medium text-ink mb-2">
                Nomor WhatsApp
              </label>
              <div className="relative">
                <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted48" />
                <input
                  id="register-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-ink text-sm placeholder:text-ink-muted48/50 focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="register-password" className="block text-sm font-medium text-ink mb-2">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted48" />
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  required
                  minLength={8}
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

            <div>
              <label htmlFor="register-confirm" className="block text-sm font-medium text-ink mb-2">
                Konfirmasi Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted48" />
                <input
                  id="register-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password"
                  required
                  minLength={8}
                  className="w-full pl-11 pr-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-ink text-sm placeholder:text-ink-muted48/50 focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                />
              </div>
            </div>

            <div className="pt-2">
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
                  'Daftar'
                )}
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-4">
            <div className="flex-1 h-px bg-hairline-soft" />
            <span className="text-xs text-ink-muted48">atau</span>
            <div className="flex-1 h-px bg-hairline-soft" />
          </div>

          {/* Login link */}
          <p className="text-center text-sm text-ink-muted48">
            Sudah punya akun?{' '}
            <Link to="/shop/login" className="text-accent font-medium hover:text-accent-hover transition-colors">
              Masuk
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-ink-muted48 mt-6">
          © {new Date().getFullYear()} Garuda Farm
        </p>
      </motion.div>
    </div>
  );
}
