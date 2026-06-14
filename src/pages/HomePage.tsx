/** Halaman Beranda — landing page + company profile Garuda Farm. */

import { Header } from '../components/home/Header';
import { HeroSection } from '../components/home/HeroSection';
import { KeunggulanSection } from '../components/home/KeunggulanSection';
import { LayananSection } from '../components/home/LayananSection';
import { TestimoniSection } from '../components/home/TestimoniSection';
import { GallerySection } from '../components/home/GallerySection';
import { BlogSection } from '../components/home/BlogSection';
import { FAQSection } from '../components/home/FAQSection';
import { ContactSection } from '../components/home/ContactSection';
import { Footer } from '../components/home/Footer';
import AIChatWidget from '../components/chat/AIChatWidget';

export function HomePage() {
  return (
    <div className="min-h-screen bg-canvas">
      <Header />
      <main>
        <HeroSection />
        <KeunggulanSection />
        <LayananSection />
        <TestimoniSection />
        <GallerySection />
        <BlogSection />
        <FAQSection />
        <ContactSection />
      </main>
      <Footer />
      <AIChatWidget />
    </div>
  );
}