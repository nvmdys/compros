import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { AdminLayout } from '../components/admin/AdminLayout';
import { DashboardPage } from './admin/DashboardPage';
import { ServicesPage } from './admin/ServicesPage';
import { BlogsPage } from './admin/BlogsPage';
import { FAQsPage } from './admin/FAQsPage';
import { TestimonialsPage } from './admin/TestimonialsPage';
import { GalleryPage } from './admin/GalleryPage';
import { OrdersPage } from './admin/OrdersPage';
import { ProductsPage } from './admin/ProductsPage';
import { AqiqahManagementPage } from './admin/AqiqahManagementPage';
import { Routes, Route } from 'react-router-dom';

function AdminRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="aqiqah" element={<AqiqahManagementPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="blogs" element={<BlogsPage />} />
        <Route path="faqs" element={<FAQsPage />} />
        <Route path="testimonials" element={<TestimonialsPage />} />
        <Route path="gallery" element={<GalleryPage />} />
      </Route>
    </Routes>
  );
}

export function AdminPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-[#D32F2F] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  // Verify admin role — prevent non-admin users from accessing admin panel
  const isAdmin = user.user_metadata?.role === 'admin';
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <AdminRoutes />;
}
