/** Keunggulan Section — 4 kartu keunggulan statis dengan ikon Lucide. */
import { ShieldCheck, Award, Truck, GraduationCap } from 'lucide-react';
import { AnimatedSection } from '../ui/AnimatedSection';

const keunggulan = [
  {
    icon: ShieldCheck,
    title: '100% Produk Halal',
    description: 'Semua produk kami dijamin halal dan diproses sesuai standar kehalalan yang ketat.',
  },
  {
    icon: Award,
    title: 'Daging Berkualitas Tinggi',
    description: 'Hewan dipelihara dengan pakan terbaik dan manajemen peternakan modern.',
  },
  {
    icon: Truck,
    title: 'Free Ongkir Jabodetabek',
    description: 'Gratis biaya pengiriman untuk seluruh wilayah Jabodetabek tanpa minimum order.',
  },
  {
    icon: GraduationCap,
    title: 'Dikelola Sarjana Peternakan',
    description: 'Dikelola oleh tenaga ahli berpendidikan sarjana peternakan berpengalaman.',
  },
];

export function KeunggulanSection() {
  return (
    <section id="keunggulan" className="tile-parchment">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <div className="section-heading">
            <span className="section-badge">Mengapa Pilih Kami?</span>
            <h2>Keunggulan Garuda Farm</h2>
            <p>
              Kami berkomitmen memberikan layanan terbaik dengan standar kualitas tertinggi
            </p>
          </div>
        </AnimatedSection>

        {/* Apple-style: each feature is a centered text block, no cards, no shadows */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {keunggulan.map((item, index) => (
            <AnimatedSection key={item.title} delay={index * 0.1}>
              <div className="text-center group">
                <div className="w-14 h-14 rounded-apple-lg bg-white flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform duration-300">
                  <item.icon size={26} className="text-accent" />
                </div>
                <h3 className="text-body-strong text-ink mb-2">{item.title}</h3>
                <p className="text-caption-apple text-ink-muted48 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}
