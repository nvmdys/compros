/** Contact Section — info kontak, alamat, dan tombol WhatsApp. */
import { MessageCircle, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { AnimatedSection } from '../ui/AnimatedSection';

export function ContactSection() {
  const contactInfo = [
    {
      icon: MapPin,
      title: 'Lokasi',
      content: 'Jl. Kopral Karta Atmajaya No.46, Cimanggu 2, Kec. Cibungbulang, Kabupaten Bogor, Jawa Barat 16630',
    },
    {
      icon: Phone,
      title: 'Telepon',
      content: '081398208411',
    },
    {
      icon: Mail,
      title: 'Email',
      content: 'info@garudafarm.id',
    },
    {
      icon: Clock,
      title: 'Jam Operasional',
      content: 'Senin – Jumat: 08.00 – 18.00 WIB\nSabtu – Minggu: 09.00 – 16.00 WIB',
    },
  ];

  const waUrl = 'https://wa.me/6281398208411?text=' + encodeURIComponent('Halo Garuda Farm, saya tertarik dengan layanan Qurban dan Aqiqah.');

  return (
    <section id="kontak" className="tile-parchment">
      <div className="max-w-grid mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <div className="section-heading">
            <span className="section-badge">Kontak</span>
            <h2>Hubungi Kami</h2>
            <p>Ada pertanyaan atau ingin memesan? Jangan ragu untuk menghubungi kami</p>
          </div>
        </AnimatedSection>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* WhatsApp Direct Contact — utility-card style */}
          <AnimatedSection className="lg:col-span-3">
            <div className="utility-card h-full flex flex-col justify-between p-8 sm:p-10 bg-white rounded-apple-lg border border-hairline-soft">
              <div>
                <h3 className="text-xl sm:text-2xl font-semibold text-ink mb-4">Konsultasi Langsung via WhatsApp</h3>
                <p className="text-ink-muted48 text-sm sm:text-base leading-relaxed mb-8">
                  Dapatkan layanan konsultasi cepat dan responsif langsung dari tim ahli kami. Kami siap melayani pertanyaan Anda seputar ketersediaan hewan Qurban & Aqiqah, detail harga paket, proses penyembelihan yang syar'i, hingga jadwal pengiriman ke lokasi Anda.
                </p>
              </div>
              <div>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20BA5A] text-white font-medium py-3.5 px-8 rounded-pill text-base transition-all shadow-sm hover:shadow-md cursor-pointer"
                >
                  <MessageCircle size={20} />
                  Hubungi via WhatsApp
                </a>
              </div>
            </div>
          </AnimatedSection>

          {/* Contact Info — clean blocks, no card borders */}
          <AnimatedSection className="lg:col-span-2" delay={0.15}>
            <div className="space-y-4">
              {contactInfo.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-4 p-5 bg-white rounded-apple-lg"
                >
                  <div className="w-10 h-10 bg-accent/8 rounded-apple-sm flex items-center justify-center shrink-0">
                    <item.icon size={18} className="text-accent" />
                  </div>
                  <div>
                    <h4 className="text-caption-strong text-ink mb-1">{item.title}</h4>
                    <p className="text-caption-apple text-ink-muted48 whitespace-pre-line">{item.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
}
