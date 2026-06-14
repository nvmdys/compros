/** Footer — info perusahaan, kontak, dan tautan media sosial. */
import { MapPin, Phone, Mail, Facebook, Instagram, Youtube } from 'lucide-react';

const socialLinks = [
  { icon: Facebook, href: 'https://web.facebook.com/people/garudafarmid/100063554501495/', label: 'Facebook' },
  { icon: Instagram, href: 'https://www.instagram.com/garudafarm.id', label: 'Instagram' },
  { icon: Youtube, href: 'https://www.youtube.com/@garudafarm/featured', label: 'YouTube' },
];

export function Footer() {
  return (
    <footer className="footer-garuda">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main footer grid - Menggunakan 2 kolom untuk Brand dan Kontak */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
          
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src="https://vddynbeaodixkjkyfxyl.supabase.co/storage/v1/object/public/assets/logo%20garuda%20farm.png"
                alt="Garuda Farm Logo"
                className="h-10 w-10 rounded-full object-cover"
              />
              <span className="text-body-strong text-ink">Garuda Farm</span>
            </div>
            <p className="text-fine-print text-ink-muted48 leading-relaxed max-w-xs">
              Peternakan berkualitas tinggi yang berdiri sejak 2012. Melayani kebutuhan qurban dan aqiqah dengan standar halal terbaik.
            </p>
          </div>

          {/* Contact + Social */}
          <div className="flex flex-col md:items-end">
            <div className="w-full md:max-w-xs">
              <p className="footer-heading">Kontak</p>
              <div className="space-y-3 mb-6">
                <div className="flex items-start gap-2">
                  <MapPin size={14} className="text-accent mt-0.5 shrink-0" />
                  <span className="text-fine-print text-ink-muted80">
                    Jl. Kopral Karta Atmajaya No.46, Cimanggu 2, Kec. Cibungbulang, Kabupaten Bogor, Jawa Barat 16630
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={14} className="text-accent shrink-0" />
                  <span className="text-fine-print text-ink-muted80">081398208411</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-accent shrink-0" />
                  <span className="text-fine-print text-ink-muted80">info@garudafarm.id</span>
                </div>
              </div>

              {/* Social icons */}
              <div className="flex items-center gap-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="w-8 h-8 rounded-apple-sm bg-hairline-soft flex items-center justify-center text-ink-muted48 hover:bg-accent hover:text-white transition-all duration-200 active:scale-95"
                  >
                    <social.icon size={14} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Legal row — Apple-style fine print */}
        <div className="border-t border-hairline pt-6">
          <p className="footer-legal text-center">
            &copy; {new Date().getFullYear()} Garuda Farm — CV Garuda Bumi Usaha. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}