/** Drawer keranjang belanja — panel samping dari kanan dengan sub-komponen per tipe item. */

import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Minus, Plus, ShoppingBag, Trash2, ArrowRight,
  Award, Sparkles, Utensils, Heart, Calendar, MapPin, User, Clock,
} from 'lucide-react';
import { useCart, CartItem as CartItemType } from '../../contexts/CartContext';
import { formatRupiah } from '../../lib/formatters';

/** Kontrol +/- quantity — reusable di semua tipe item. */
function QuantityControl({
  quantity,
  onDecrease,
  onIncrease,
}: {
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <div className="flex items-center gap-0.5">
      <button
        type="button"
        onClick={onDecrease}
        className="w-7 h-7 rounded-full bg-white border border-hairline flex items-center justify-center hover:border-accent/30 transition-colors"
      >
        <Minus size={12} className="text-ink" />
      </button>
      <span className="w-8 text-center text-sm font-medium text-ink">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        className="w-7 h-7 rounded-full bg-white border border-hairline flex items-center justify-center hover:border-accent/30 transition-colors"
      >
        <Plus size={12} className="text-ink" />
      </button>
    </div>
  );
}

/** Tombol hapus item. */
function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-red-500/10 transition-colors flex-shrink-0"
      title="Hapus"
    >
      <Trash2 size={13} className="text-ink-muted48 hover:text-red-500" />
    </button>
  );
}

/** Kartu item Qurban — gambar, info shohibul, distribusi, harga. */
function QurbanCartItem({
  item,
  onRemove,
  onUpdateQuantity,
}: {
  item: CartItemType;
  onRemove: () => void;
  onUpdateQuantity: (qty: number) => void;
}) {
  return (
    <motion.div
      key={item.id}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 50 }}
      className="bg-canvas-parchment rounded-apple-md p-4 border border-hairline-soft"
    >
      <div className="flex gap-3">
        {/* Gambar produk atau ikon placeholder */}
        {item.imageUrl ? (
          <div className="w-16 h-16 rounded-apple-sm overflow-hidden bg-white flex-shrink-0 border border-hairline-soft">
            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="w-16 h-16 rounded-apple-sm bg-accent/10 flex items-center justify-center flex-shrink-0 text-accent border border-hairline-soft">
            <Award size={24} />
          </div>
        )}

        {/* Detail item */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-ink truncate">{item.name}</h4>
              <p className="text-xs text-ink-muted48 mt-0.5">
                {item.code} {item.weight ? `· ${item.weight} kg` : ''}
              </p>
            </div>
            <RemoveButton onClick={onRemove} />
          </div>

          {/* Info shohibul (data ibadah qurban) */}
          {item.qurbanConfig && (
            <div className="mt-3.5 bg-white/60 rounded p-2.5 border border-hairline-soft space-y-1.5 text-[11px] text-ink-muted80">
              <div className="flex items-center gap-1 font-semibold text-ink">
                <User size={10} className="text-accent" />
                <span>Shohibul: {item.qurbanConfig.shohibulName}</span>
                <span className="text-[9px] bg-accent/10 text-accent px-1.5 py-0.2 rounded font-normal ml-auto capitalize">
                  {item.qurbanConfig.type}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin size={10} className="text-ink-muted48" />
                <span>Distribusi: {item.qurbanConfig.distribution}</span>
              </div>
              <div className="flex items-center gap-1">
                <Sparkles size={10} className="text-ink-muted48" />
                <span>Dokumentasi: {item.qurbanConfig.documentation ? 'Foto & Video' : 'Tidak Meminta'}</span>
              </div>
              {item.qurbanConfig.notes && (
                <p className="text-[10px] italic text-ink-muted48 pl-3.5 mt-1 border-l-2 border-hairline border-solid">
                  "{item.qurbanConfig.notes}"
                </p>
              )}
            </div>
          )}

          {/* Harga dan kontrol jumlah */}
          <div className="flex items-center justify-between mt-3.5">
            <p className="text-sm font-semibold text-accent">
              {formatRupiah(item.price * item.quantity)}
            </p>
            <QuantityControl
              quantity={item.quantity}
              onDecrease={() => onUpdateQuantity(item.quantity - 1)}
              onIncrease={() => onUpdateQuantity(item.quantity + 1)}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/** Kartu item Aqiqah — info anak, pengiriman, add-on, harga. */
function AqiqahCartItem({
  item,
  onRemove,
  onUpdateQuantity,
}: {
  item: CartItemType;
  onRemove: () => void;
  onUpdateQuantity: (qty: number) => void;
}) {
  return (
    <motion.div
      key={item.id}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 50 }}
      className="bg-canvas-parchment rounded-apple-md p-4 border border-hairline-soft"
    >
      <div className="flex gap-3">
        {/* Ikon aqiqah */}
        <div className="w-16 h-16 rounded-apple-sm bg-green-500/10 flex items-center justify-center flex-shrink-0 text-green-600 border border-hairline-soft">
          <Utensils size={24} />
        </div>

        {/* Detail item */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-ink truncate">{item.name}</h4>
              <p className="text-xs text-ink-muted48 mt-0.5">
                {item.aqiqahBox} Box · Nasi {item.aqiqahNasi === 'biasa' ? 'Biasa' : 'Kebuli'}
              </p>
            </div>
            <RemoveButton onClick={onRemove} />
          </div>

          {/* Info anak dan pengiriman (data ibadah aqiqah) */}
          {item.aqiqahConfig && (
            <div className="mt-3.5 bg-white/60 rounded p-2.5 border border-hairline-soft space-y-1.5 text-[11px] text-ink-muted80">
              <div className="flex items-center gap-1 font-semibold text-ink">
                <Heart size={10} className="text-accent" />
                <span>Anak: {item.aqiqahConfig.childName}</span>
                <span className="text-[9px] bg-green-500/10 text-green-600 px-1.5 py-0.2 rounded font-normal ml-auto">
                  {item.aqiqahConfig.childGender}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <User size={10} className="text-ink-muted48" />
                <span>Orang Tua: {item.aqiqahConfig.parentsName}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar size={10} className="text-ink-muted48" />
                <span>Tanggal: {item.aqiqahConfig.aqiqahDate}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock size={10} className="text-ink-muted48" />
                <span>Pengiriman: {item.aqiqahConfig.shippingTime} WIB</span>
              </div>
              <div className="flex items-start gap-1">
                <MapPin size={10} className="text-ink-muted48 mt-0.5 flex-shrink-0" />
                <span className="leading-tight">Alamat: {item.aqiqahConfig.shippingAddress}</span>
              </div>

              {/* Daftar add-on (menu tambahan) */}
              {item.aqiqahConfig.addOns && item.aqiqahConfig.addOns.length > 0 && (
                <div className="pt-2 border-t border-hairline border-solid space-y-1">
                  <p className="text-[10px] font-bold text-ink-muted48">Menu Tambahan (Add-ons):</p>
                  <div className="space-y-1 pl-1">
                    {item.aqiqahConfig.addOns.map((addon, idx) => (
                      <div key={idx} className="flex justify-between items-center text-[10px] text-ink-muted80">
                        <span>• {addon.item} (x{addon.quantity})</span>
                        <span>{formatRupiah(addon.harga * addon.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Harga dan kontrol jumlah */}
          <div className="flex items-center justify-between mt-3.5">
            <p className="text-sm font-semibold text-accent">
              {formatRupiah(item.price * item.quantity)}
            </p>
            <QuantityControl
              quantity={item.quantity}
              onDecrease={() => onUpdateQuantity(item.quantity - 1)}
              onIncrease={() => onUpdateQuantity(item.quantity + 1)}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
 * SUB-KOMPONEN: Item Lainnya di Keranjang
 * ═══════════════════════════════════════════════════════════════════════ */
function OtherCartItem({
  item,
  onRemove,
  onUpdateQuantity,
}: {
  item: CartItemType;
  onRemove: () => void;
  onUpdateQuantity: (qty: number) => void;
}) {
  return (
    <motion.div
      key={item.id}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 50 }}
      className="bg-canvas-parchment rounded-apple-md p-4 border border-hairline-soft"
    >
      <div className="flex gap-3">
        <div className="w-16 h-16 rounded-apple-sm bg-black/[0.05] flex items-center justify-center flex-shrink-0 text-ink-muted48">
          <ShoppingBag size={24} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-ink truncate">{item.name}</h4>
              <p className="text-xs text-ink-muted48 mt-0.5">{item.code} · {item.category}</p>
            </div>
            <RemoveButton onClick={onRemove} />
          </div>
          <div className="flex items-center justify-between mt-3">
            <p className="text-sm font-semibold text-accent">
              {formatRupiah(item.price * item.quantity)}
            </p>
            <QuantityControl
              quantity={item.quantity}
              onDecrease={() => onUpdateQuantity(item.quantity - 1)}
              onIncrease={() => onUpdateQuantity(item.quantity + 1)}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
 * KOMPONEN UTAMA: CartDrawer
 * ═══════════════════════════════════════════════════════════════════════ */

export function CartDrawer() {
  const { items, totalItems, totalPrice, isOpen, closeCart, removeItem, updateQuantity, clearCart } = useCart();

  // Kelompokkan item berdasarkan tipe untuk section yang berbeda
  const qurbanItems = items.filter((item) => item.type === 'qurban');
  const aqiqahItems = items.filter((item) => item.type === 'aqiqah');
  const otherItems = items.filter((item) => item.type !== 'qurban' && item.type !== 'aqiqah');

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop — overlay gelap di belakang drawer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm"
            onClick={closeCart}
          />

          {/* Drawer — panel dari kanan */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 z-[60] w-full sm:w-[450px] h-full bg-white shadow-2xl flex flex-col"
          >
            {/* ─── Header ─── */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-hairline-soft">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center">
                  <ShoppingBag size={18} className="text-accent" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-ink">Keranjang Belanja</h2>
                  <p className="text-xs text-ink-muted48">{totalItems} item ibadah terpilih</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="w-8 h-8 rounded-full bg-canvas-parchment flex items-center justify-center hover:bg-black/[0.06] transition-colors"
              >
                <X size={16} className="text-ink" />
              </button>
            </div>

            {/* ─── Daftar Item ─── */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
              {items.length === 0 ? (
                /* State kosong — tampilkan CTA ke katalog */
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="w-20 h-20 rounded-full bg-canvas-parchment flex items-center justify-center mb-5">
                    <ShoppingBag size={32} className="text-ink-muted48" />
                  </div>
                  <h3 className="text-base font-semibold text-ink mb-2">Keranjang Kosong</h3>
                  <p className="text-sm text-ink-muted48 mb-6 max-w-xs leading-relaxed">
                    Belum ada layanan ibadah yang dipilih. Mari pilih hewan qurban atau paket aqiqah Anda!
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2 w-full max-w-xs justify-center">
                    <Link to="/shop/qurban" onClick={closeCart} className="btn-primary !py-2.5 !px-4 !text-xs flex-1 text-center justify-center">
                      Katalog Qurban
                    </Link>
                    <Link to="/shop/aqiqah" onClick={closeCart} className="btn-secondary !py-2.5 !px-4 !text-xs flex-1 text-center justify-center">
                      Katalog Aqiqah
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* ─── Section Qurban ─── */}
                  {qurbanItems.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold text-accent uppercase tracking-wider flex items-center gap-1.5 border-b border-accent/10 pb-1.5">
                        <Award size={14} /> Layanan Ibadah Qurban ({qurbanItems.length})
                      </h3>
                      <div className="space-y-3">
                        {qurbanItems.map((item) => (
                          <QurbanCartItem
                            key={item.id}
                            item={item}
                            onRemove={() => removeItem(item.id)}
                            onUpdateQuantity={(qty) => updateQuantity(item.id, qty)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ─── Section Aqiqah ─── */}
                  {aqiqahItems.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold text-accent uppercase tracking-wider flex items-center gap-1.5 border-b border-accent/10 pb-1.5">
                        <Utensils size={14} /> Layanan Ibadah Aqiqah ({aqiqahItems.length})
                      </h3>
                      <div className="space-y-3">
                        {aqiqahItems.map((item) => (
                          <AqiqahCartItem
                            key={item.id}
                            item={item}
                            onRemove={() => removeItem(item.id)}
                            onUpdateQuantity={(qty) => updateQuantity(item.id, qty)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ─── Section Lainnya ─── */}
                  {otherItems.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold text-ink-muted80 uppercase tracking-wider flex items-center gap-1.5 border-b border-hairline-soft pb-1.5">
                        <ShoppingBag size={14} /> Produk Lainnya ({otherItems.length})
                      </h3>
                      <div className="space-y-3">
                        {otherItems.map((item) => (
                          <OtherCartItem
                            key={item.id}
                            item={item}
                            onRemove={() => removeItem(item.id)}
                            onUpdateQuantity={(qty) => updateQuantity(item.id, qty)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ─── Footer: Ringkasan & Tombol Checkout ─── */}
            {items.length > 0 && (
              <div className="border-t border-hairline-soft px-6 py-5 bg-white">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-xs text-ink-muted48">Total ({totalItems} item)</p>
                    <p className="text-xl font-semibold text-ink">{formatRupiah(totalPrice)}</p>
                  </div>
                  <button type="button" onClick={clearCart} className="text-xs text-ink-muted48 hover:text-accent transition-colors">
                    Kosongkan
                  </button>
                </div>
                <Link to="/shop/checkout" onClick={closeCart} className="btn-primary w-full justify-center !py-3 !text-sm gap-2">
                  Checkout
                  <ArrowRight size={16} />
                </Link>
                <button type="button" onClick={closeCart} className="w-full text-center mt-3 text-sm text-ink-muted48 hover:text-ink transition-colors py-1">
                  Lanjut Belanja
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
