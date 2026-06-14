import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Shield, Truck, Award, Phone } from 'lucide-react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

const features = [
  {
    icon: Shield,
    title: 'Hewan Terjamin',
    desc: 'Setiap hewan diperiksa kesehatan & kelayakannya oleh tim ahli.',
  },
  {
    icon: Truck,
    title: 'Pengiriman Aman',
    desc: 'Pengiriman langsung ke lokasi dengan handling yang profesional.',
  },
  {
    icon: Award,
    title: 'Sertifikasi Halal',
    desc: 'Semua hewan telah melalui proses sesuai syariat Islam.',
  },
  {
    icon: Phone,
    title: 'Konsultasi Gratis',
    desc: 'Tim kami siap membantu Anda memilih hewan yang tepat.',
  },
];

export function ShopHome() {
  useDocumentTitle('Toko Online');

  return (
    <div>
      {/* ─── HERO ─── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#1d1d1f] via-[#2a2a2c] to-[#1d1d1f]">
        <div className="absolute inset-0 opacity-20">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://vddynbeaodixkjkyfxyl.supabase.co/storage/v1/object/public/assets/background%20herosection.png')",
            }}
          />
        </div>
        {/* Decorative accent glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/5 rounded-full blur-[80px]" />

        <div className="relative z-10 max-w-grid mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-pill bg-accent/15 text-accent-light text-xs font-semibold tracking-wide mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                Pemesanan Dibuka
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-white mb-6"
              style={{
                fontSize: 'clamp(32px, 5vw, 52px)',
                fontWeight: 600,
                lineHeight: 1.1,
                letterSpacing: '-0.02em',
              }}
            >
              Pilih Hewan Terbaik
              <br />
              untuk Ibadah Anda.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-white/50 text-lg sm:text-xl leading-relaxed mb-10 max-w-lg"
            >
              Katalog lengkap hewan Qurban dan Aqiqah berkualitas, langsung dari peternakan Garuda Farm.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link
                to="/shop/qurban"
                className="btn-primary !py-3.5 !px-8 !text-base group inline-flex items-center gap-2"
              >
                Katalog Qurban
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/shop/aqiqah"
                className="btn-secondary !text-white/80 !border-white/20 hover:!bg-white/10 !py-3.5 !px-8 !text-base"
              >
                Katalog Aqiqah
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── CATEGORY TILES ─── */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-grid mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="section-badge">Kategori</span>
            <h2
              className="text-ink mt-4"
              style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 600, lineHeight: 1.1 }}
            >
              Pilih Kebutuhan Anda
            </h2>
            <p className="text-ink-muted48 mt-3 text-base max-w-xl mx-auto">
              Hewan ternak pilihan untuk ibadah Qurban dan Aqiqah
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {/* Qurban Card */}
            <Link to="/shop/qurban" className="group">
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.3 }}
                className="relative overflow-hidden rounded-apple-lg bg-gradient-to-br from-accent to-accent-hover p-8 sm:p-10 min-h-[320px] flex flex-col justify-center"
              >
                <div className="absolute top-6 right-6">
                  <span className="inline-flex items-center px-3 py-1 rounded-pill bg-white/20 text-white text-xs font-semibold">
                    Tersedia
                  </span>
                </div>
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-[60px]" />
                
                <div className="relative z-10 flex flex-col items-center text-center">
                  <h3 className="text-2xl sm:text-3xl font-semibold text-white mb-2">Hewan Qurban</h3>
                  <p className="text-white/70 text-sm leading-relaxed mb-6 max-w-sm">
                    Sapi, kambing, dan domba berkualitas untuk ibadah Qurban Anda. Hewan sehat dan sesuai syariat.
                  </p>
                  <span className="inline-flex items-center gap-2 text-white text-sm font-medium group-hover:gap-3 transition-all">
                    Lihat Katalog <ArrowRight size={16} />
                  </span>
                </div>
              </motion.div>
            </Link>

            {/* Aqiqah Card */}
            <Link to="/shop/aqiqah" className="group">
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.3 }}
                className="relative overflow-hidden rounded-apple-lg bg-gradient-to-br from-accent to-accent-hover p-8 sm:p-10 min-h-[320px] flex flex-col justify-center"
              >
                <div className="absolute top-6 right-6">
                  <span className="inline-flex items-center px-3 py-1 rounded-pill bg-white/20 text-white text-xs font-semibold">
                    Tersedia
                  </span>
                </div>
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-[60px]" />

                <div className="relative z-10 flex flex-col items-center text-center">
                  <h3 className="text-2xl sm:text-3xl font-semibold text-white mb-2">Hewan Aqiqah</h3>
                  <p className="text-white/70 text-sm leading-relaxed mb-6 max-w-sm">
                    Kambing dan domba pilihan untuk menyambut kelahiran buah hati. Termasuk layanan potong dan masak.
                  </p>
                  <span className="inline-flex items-center gap-2 text-white text-sm font-medium group-hover:gap-3 transition-all">
                    Lihat Katalog <ArrowRight size={16} />
                  </span>
                </div>
              </motion.div>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── FEATURES / KEUNGGULAN ─── */}
      <section className="py-16 sm:py-24 bg-canvas-parchment">
        <div className="max-w-grid mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="section-badge">Mengapa Garuda Farm</span>
            <h2
              className="text-ink mt-4"
              style={{ fontSize: 'clamp(24px, 3.5vw, 36px)', fontWeight: 600, lineHeight: 1.1 }}
            >
              Belanja dengan Tenang
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="bg-white rounded-apple-lg p-6 text-center hover:shadow-lg transition-shadow duration-300"
              >
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                  <feat.icon size={22} className="text-accent" />
                </div>
                <h3 className="text-base font-semibold text-ink mb-2">{feat.title}</h3>
                <p className="text-sm text-ink-muted48 leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


    </div>
  );
}
