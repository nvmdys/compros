/**
 * Context Keranjang Belanja — state management cart + persistensi localStorage.
 * Dipakai di seluruh area /shop/* untuk mengelola item, quantity, dan checkout.
 */

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

/* ─── Tipe ─── */

export interface QurbanConfig {
  shohibulName: string;
  type: 'personal' | 'patungan';
  distribution: 'Salurkan ke Desa Tertinggal' | 'Ambil Sendiri di Peternakan' | 'Kirim Hewan Utuh ke Rumah';
  documentation: boolean;
  notes?: string;
}

export interface AqiqahConfig {
  childName: string;
  childGender: 'Laki-laki' | 'Perempuan';
  parentsName: string;
  aqiqahDate: string;
  shippingTime: string;
  shippingAddress: string;
  addOns?: { item: string; harga: number; quantity: number }[];
}

export interface CartItem {
  id: string;
  productId?: string;
  type: 'qurban' | 'aqiqah';
  name: string;
  code: string;
  category: string;
  weight?: number;
  price: number;
  quantity: number;
  imageUrl?: string;
  aqiqahTier?: string;
  aqiqahGender?: string;
  aqiqahNasi?: string;
  aqiqahBox?: number;
  qurbanConfig?: QurbanConfig;
  aqiqahConfig?: AqiqahConfig;
}

interface CartContextType {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getItemCount: (productId: string) => number;
}

const CartContext = createContext<CartContextType | null>(null);
const CART_STORAGE_KEY = 'gf_cart';

/* ─── Provider ─── */

export function CartProvider({ children }: { children: ReactNode }) {
  // Inisialisasi dari localStorage (lazy init, hanya baca sekali)
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      // Validasi struktur setiap item
      return parsed.filter(
        (item: CartItem) =>
          item?.id && item?.name &&
          typeof item.price === 'number' && item.price >= 0 &&
          typeof item.quantity === 'number' && item.quantity > 0 && item.quantity <= 100
      );
    } catch {
      return [];
    }
  });

  const [isOpen, setIsOpen] = useState(false);

  // Sinkronkan ke localStorage setiap kali items berubah
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const totalItems = items.reduce((t, i) => t + i.quantity, 0);
  const totalPrice = items.reduce((t, i) => t + i.price * i.quantity, 0);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((p) => !p), []);

  // Tambah item — merge jika config identik, buat baru jika tidak
  const addItem = useCallback((newItem: Omit<CartItem, 'id'>) => {
    setItems((prev) => {
      const idx = prev.findIndex((item) => {
        if (item.type !== newItem.type) return false;
        if (newItem.type === 'qurban') {
          return item.productId === newItem.productId &&
            JSON.stringify(item.qurbanConfig) === JSON.stringify(newItem.qurbanConfig);
        }
        if (newItem.type === 'aqiqah') {
          return item.aqiqahTier === newItem.aqiqahTier &&
            item.aqiqahGender === newItem.aqiqahGender &&
            item.aqiqahNasi === newItem.aqiqahNasi &&
            JSON.stringify(item.aqiqahConfig) === JSON.stringify(newItem.aqiqahConfig);
        }
        return false;
      });

      if (idx > -1) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + (newItem.quantity || 1) } : item
        );
      }

      const id = `cart-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      return [...prev, { ...newItem, id, quantity: newItem.quantity || 1 }];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  // Quantity <= 0 otomatis hapus item
  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.id !== id));
    } else {
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
    }
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const getItemCount = useCallback(
    (productId: string) => items.find((i) => i.productId === productId)?.quantity ?? 0,
    [items]
  );

  return (
    <CartContext.Provider
      value={{ items, totalItems, totalPrice, isOpen, openCart, closeCart, toggleCart, addItem, removeItem, updateQuantity, clearCart, getItemCount }}
    >
      {children}
    </CartContext.Provider>
  );
}

/** Hook akses keranjang — harus di dalam CartProvider */
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart harus di dalam <CartProvider>');
  return ctx;
}
