/** Layout Admin — sidebar navigasi + area konten utama (Outlet). */
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  HelpCircle,
  MessageSquareQuote,
  Image,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ShoppingBag,
  Package,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';

const sidebarLinks = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Pesanan', href: '/admin/orders', icon: ShoppingBag },
  { label: 'Produk Qurban', href: '/admin/products', icon: Package },
  { label: 'Aqiqah Management', href: '/admin/aqiqah', icon: Sparkles },
  { label: 'Layanan', href: '/admin/services', icon: Briefcase },
  { label: 'Blog', href: '/admin/blogs', icon: FileText },
  { label: 'FAQ', href: '/admin/faqs', icon: HelpCircle },
  { label: 'Testimoni', href: '/admin/testimonials', icon: MessageSquareQuote },
  { label: 'Galeri', href: '/admin/gallery', icon: Image },
];

export function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  const location = useLocation();

  const currentPage = sidebarLinks.find(
    (link) => link.href === location.pathname
  );

  const pageName = currentPage ? currentPage.label : 'Dashboard';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 h-screen inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform lg:transform-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center gap-3 px-6 h-16 border-b border-gray-100">
          <div className="w-10 h-10 overflow-hidden rounded-full shadow-sm border border-gray-100">
            <img 
              src="https://vddynbeaodixkjkyfxyl.supabase.co/storage/v1/object/public/assets/logo%20garuda%20farm.png" 
              alt="Garuda Farm Logo" 
              className="w-full h-full object-cover"
            />
          </div>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden text-gray-400">
            <X size={20} />
          </button>
        </div>

        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-140px)] pb-20">
          {sidebarLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                location.pathname === link.href
                  ? 'bg-red-50 text-[#D32F2F] border border-red-100'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <link.icon size={18} />
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-3 px-3">
            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 text-xs font-bold">
              {user?.email?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.email}</p>
              <p className="text-xs text-gray-400">Admin</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors w-56"
          >
            <LogOut size={16} />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 gap-4">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-600">
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-1 text-sm text-gray-400">
            <span>Admin</span>
            <ChevronRight size={14} />
            <span>{pageName}</span>
          </div>
          <div className="ml-auto">
            <Link
              to="/"
              className="text-sm text-gray-500 hover:text-[#D32F2F] transition-colors"
            >
              Lihat Website
            </Link>
          </div>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
