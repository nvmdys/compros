import { useEffect, useState } from 'react';
import { supabaseAdmin as supabase } from '../../lib/supabase';
import { Briefcase, FileText, HelpCircle, MessageSquareQuote, Image, Users, ShoppingBag, Package, CreditCard } from 'lucide-react';
import { AnimatedScale } from '../../components/ui/AnimatedSection';

interface Stats {
  services: number;
  blogs: number;
  faqs: number;
  testimonials: number;
  gallery: number;
  admins: number;
  orders: number;
  products: number;
  revenue: number;
}

function formatRupiah(num: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
}

export function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    services: 0, blogs: 0, faqs: 0, testimonials: 0, gallery: 0, admins: 0,
    orders: 0, products: 0, revenue: 0,
  });

  useEffect(() => {
    async function fetchStats() {
      try {
        const [services, blogs, faqs, testimonials, gallery, orders, products, paidOrders] = await Promise.all([
          supabase.from('services').select('id', { count: 'exact', head: true }),
          supabase.from('blogs').select('id', { count: 'exact', head: true }),
          supabase.from('faqs').select('id', { count: 'exact', head: true }),
          supabase.from('testimonials').select('id', { count: 'exact', head: true }),
          supabase.from('gallery_images').select('id', { count: 'exact', head: true }),
          Promise.resolve(supabase.from('orders').select('id', { count: 'exact', head: true })).catch(() => ({ count: 0, data: null, error: null })),
          Promise.resolve(supabase.from('products').select('id', { count: 'exact', head: true })).catch(() => ({ count: 0, data: null, error: null })),
          Promise.resolve(supabase.from('orders').select('total_amount').eq('payment_status', 'paid')).catch(() => ({ data: [], error: null })),
        ]);

        const totalRevenue = (paidOrders.data || []).reduce(
          (sum: number, o: { total_amount: number }) => sum + (o.total_amount || 0), 0
        );

        setStats({
          services: services.count ?? 0,
          blogs: blogs.count ?? 0,
          faqs: faqs.count ?? 0,
          testimonials: testimonials.count ?? 0,
          gallery: gallery.count ?? 0,
          admins: 1,
          orders: orders.count ?? 0,
          products: products.count ?? 0,
          revenue: totalRevenue,
        });
      } catch (err) {
        console.warn('Failed to fetch some dashboard stats:', err);
      }
    }
    fetchStats();
  }, []);

  const cards = [
    { label: 'Pesanan', value: stats.orders, icon: ShoppingBag, color: 'bg-rose-50 text-rose-600' },
    { label: 'Produk', value: stats.products, icon: Package, color: 'bg-blue-50 text-blue-600' },
    { label: 'Revenue', value: formatRupiah(stats.revenue), icon: CreditCard, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Admin', value: stats.admins, icon: Users, color: 'bg-purple-50 text-purple-600' },
    { label: 'Layanan', value: stats.services, icon: Briefcase, color: 'bg-sky-50 text-sky-600' },
    { label: 'Blog', value: stats.blogs, icon: FileText, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'FAQ', value: stats.faqs, icon: HelpCircle, color: 'bg-amber-50 text-amber-600' },
    { label: 'Testimoni', value: stats.testimonials, icon: MessageSquareQuote, color: 'bg-purple-50 text-purple-600' },
    { label: 'Galeri', value: stats.gallery, icon: Image, color: 'bg-cyan-50 text-cyan-600' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {cards.map((card, index) => (
          <AnimatedScale key={card.label} delay={index * 0.05}>
            <div className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 ${card.color} rounded-lg flex items-center justify-center`}>
                  <card.icon size={20} />
                </div>
                <span className={`${typeof card.value === 'string' ? 'text-lg' : 'text-2xl'} font-bold text-gray-900`}>{card.value}</span>
              </div>
              <p className="text-sm text-gray-500 font-medium">{card.label}</p>
            </div>
          </AnimatedScale>
        ))}
      </div>
    </div>
  );
}
