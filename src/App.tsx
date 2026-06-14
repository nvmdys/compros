import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Eagerly loaded (small, always needed)
import { ShopAuthProvider } from './contexts/ShopAuthContext';
import { CartProvider } from './contexts/CartContext';

// Lazy-loaded pages for code splitting (Performance K1)
const HomePage = lazy(() => import('./pages/HomePage').then(m => ({ default: m.HomePage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then(m => ({ default: m.AdminPage })));
const AdminLoginPage = lazy(() => import('./pages/admin/LoginPage').then(m => ({ default: m.LoginPage })));
const ShopLayout = lazy(() => import('./pages/shop/ShopLayout').then(m => ({ default: m.ShopLayout })));
const ShopHome = lazy(() => import('./pages/shop/ShopHome').then(m => ({ default: m.ShopHome })));
const LoginPage = lazy(() => import('./pages/shop/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/shop/RegisterPage').then(m => ({ default: m.RegisterPage })));
const CatalogQurban = lazy(() => import('./pages/shop/CatalogQurban').then(m => ({ default: m.CatalogQurban })));
const CatalogAqiqah = lazy(() => import('./pages/shop/CatalogAqiqah').then(m => ({ default: m.CatalogAqiqah })));
const ProfilePage = lazy(() => import('./pages/shop/ProfilePage').then(m => ({ default: m.ProfilePage })));
const CheckoutPage = lazy(() => import('./pages/shop/CheckoutPage').then(m => ({ default: m.CheckoutPage })));
const OrderStatusPage = lazy(() => import('./pages/shop/OrderStatusPage').then(m => ({ default: m.OrderStatusPage })));

// Full-page loading spinner
function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas-parchment">
      <div className="text-center">
        <div className="w-10 h-10 border-3 border-accent/20 border-t-accent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-ink-muted48">Memuat halaman...</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Landing / Company Profile */}
          <Route path="/" element={<HomePage />} />

          {/* Admin */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/*" element={<AdminPage />} />

          {/* E-Commerce / Shop — wrapped with ShopAuthProvider + CartProvider */}
          <Route
            path="/shop"
            element={
              <ShopAuthProvider>
                <CartProvider>
                  <ShopLayout />
                </CartProvider>
              </ShopAuthProvider>
            }
          >
            <Route index element={<ShopHome />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="qurban" element={<CatalogQurban />} />
            <Route path="aqiqah" element={<CatalogAqiqah />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="order/:orderId" element={<OrderStatusPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
