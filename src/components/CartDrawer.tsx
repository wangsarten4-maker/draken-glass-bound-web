import { useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { buildCartWhatsAppUrl, formatNpr } from '../data/brandConfig';
import { useStore } from '../context/StoreContext';
import { OrderRecord, PaymentMethod } from '../types/store';
import { ProductArtwork } from './ProductArtwork';

const PAYMENT_OPTIONS: Array<{ value: PaymentMethod; label: string }> = [
  { value: 'cod', label: 'Cash on Delivery' },
  { value: 'esewa', label: 'eSewa' },
  { value: 'khalti', label: 'Khalti' },
  { value: 'bank', label: 'Bank Transfer' },
];

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartTotalNpr,
    navigate,
    validateCoupon,
    submitOrder,
    effectiveSiteConfig,
  } = useStore();

  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountNpr: number } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);

  if (!cartOpen) return null;

  const discountNpr = appliedCoupon ? Math.min(appliedCoupon.discountNpr, cartTotalNpr) : 0;
  const finalTotalNpr = Math.max(0, cartTotalNpr - discountNpr);

  const targetBrand = cart[0]?.brand ?? 'hellbound';
  const whatsappUrl = buildCartWhatsAppUrl(cart, customer, targetBrand).replace(
    /wa\.me\/\d+/,
    `wa.me/${effectiveSiteConfig.brands[targetBrand].whatsappNumber}`
  );

  const handleApplyCoupon = async () => {
    const code = couponInput.trim();
    if (!code) return;
    setCouponError(null);
    setCheckingCoupon(true);
    try {
      const result = await validateCoupon(code, cartTotalNpr);
      if (result.valid && result.coupon) {
        setAppliedCoupon({ code: result.coupon.code, discountNpr: result.discountNpr });
        setCouponError(null);
      } else {
        setAppliedCoupon(null);
        setCouponError(result.error || 'Invalid or expired promo code.');
      }
    } catch {
      setAppliedCoupon(null);
      setCouponError('Unable to validate promo code right now.');
    } finally {
      setCheckingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError(null);
  };

  const handlePlaceOrder = async () => {
    setOrderError(null);
    if (!customer.name.trim()) {
      setOrderError('Please enter your full name.');
      return;
    }
    if (customer.phone.trim().length < 5) {
      setOrderError('Please enter a valid phone number.');
      return;
    }
    if (!customer.address.trim()) {
      setOrderError('Please enter your delivery address.');
      return;
    }

    setSubmittingOrder(true);
    try {
      const created = await submitOrder({
        customerName: customer.name.trim(),
        phone: customer.phone.trim(),
        email: customer.email.trim(),
        address: customer.address.trim(),
        items: cart.map((item) => ({
          productId: item.productId,
          brand: item.brand,
          name: item.name,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          unitPriceNpr: item.priceNpr,
          image: item.image || '',
        })),
        subtotalNpr: cartTotalNpr,
        discountNpr,
        couponCode: appliedCoupon?.code ?? '',
        paymentMethod,
        notes: '',
      });
      setPlacedOrder(created);
      clearCart();
      setAppliedCoupon(null);
      setCouponInput('');
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : 'Unable to place order right now.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="bg-[#0d0d10] text-neutral-100 border-l border-neutral-800 w-full max-w-md h-full flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-neutral-300" />
            <h2 className="font-luxury text-2xl text-white">Shopping Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setCartOpen(false);
              setPlacedOrder(null);
              setOrderError(null);
            }}
            aria-label="Close shopping bag"
            className="p-2 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cart Items or Order Receipt */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {placedOrder ? (
            <div className="py-10 space-y-5">
              <div className="flex items-start gap-3 p-4 bg-emerald-950/40 border border-emerald-700/60 text-emerald-200">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white">Order Placed Successfully</p>
                  <p className="text-xs text-emerald-200/90">
                    Reference: <span className="font-mono font-bold text-[#c9a24d]">{placedOrder.orderNumber}</span>
                  </p>
                  <p className="text-xs text-emerald-200/80 leading-relaxed">
                    We have recorded your order for {formatNpr(placedOrder.totalNpr)} ({placedOrder.paymentMethod.toUpperCase()}). Our team will call {placedOrder.phone} to confirm dispatch.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPlacedOrder(null);
                  setCartOpen(false);
                }}
                className="w-full py-3 bg-white text-neutral-950 text-xs font-bold uppercase tracking-[0.16em]"
              >
                Continue Shopping
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-luxury text-2xl text-neutral-300">Your bag is empty</p>
              <p className="text-xs text-neutral-500">
                Explore Hell Bound, Glasskin Nepal, or Draken Studio to add items.
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 pb-4 border-b border-neutral-800/80"
              >
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    navigate('product', item.productId);
                  }}
                  className="w-20 h-20 shrink-0 border border-neutral-800 bg-neutral-900"
                >
                  <ProductArtwork
                    brand={item.brand}
                    imageUrl={item.image}
                    svgVariant={item.svgVariant}
                    alt={item.name}
                    className="w-full h-full"
                    hoverZoom={false}
                  />
                </button>
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-400">
                    {effectiveSiteConfig.brands[item.brand].shortName}
                  </p>
                  <p className="text-sm font-medium text-white truncate">{item.name}</p>
                  <p className="text-xs text-neutral-400">
                    {item.size} · {item.color}
                  </p>
                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center border border-neutral-800">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 text-neutral-300 hover:text-white"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 text-neutral-300 hover:text-white"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold tabular-nums text-white">
                        {formatNpr(item.priceNpr * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-neutral-500 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Checkout Footer */}
        {!placedOrder && cart.length > 0 && (
          <div className="border-t border-neutral-800 bg-[#09090b] p-5 space-y-3.5 max-h-[62vh] overflow-y-auto">
            {/* Promo Code */}
            <div className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Promo code"
                    value={couponInput}
                    disabled={Boolean(appliedCoupon)}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    className="w-full pl-8 pr-3 py-2 bg-neutral-900 border border-neutral-800 text-xs text-white uppercase placeholder:normal-case placeholder:text-neutral-500 focus:outline-none focus:border-neutral-500 disabled:opacity-60"
                  />
                </div>
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="px-3 py-2 border border-neutral-700 text-xs text-neutral-300 hover:text-white"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={checkingCoupon || !couponInput.trim()}
                    onClick={handleApplyCoupon}
                    className="px-3.5 py-2 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 text-xs font-semibold uppercase tracking-wider text-white"
                  >
                    {checkingCoupon ? '...' : 'Apply'}
                  </button>
                )}
              </div>
              {couponError && <p className="text-[11px] text-red-400">{couponError}</p>}
              {appliedCoupon && (
                <p className="text-[11px] text-emerald-400">
                  Code {appliedCoupon.code} applied (−{formatNpr(discountNpr)})
                </p>
              )}
            </div>

            {/* Delivery Details */}
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.18em] text-neutral-400">
                Delivery &amp; Payment Details
              </p>
              <input
                type="text"
                placeholder="Your Full Name *"
                value={customer.name}
                onChange={(e) => setCustomer((c) => ({ ...c, name: e.target.value }))}
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-neutral-500"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="tel"
                  placeholder="Phone Number *"
                  value={customer.phone}
                  onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value }))}
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-neutral-500"
                />
                <input
                  type="email"
                  placeholder="Email (optional)"
                  value={customer.email}
                  onChange={(e) => setCustomer((c) => ({ ...c, email: e.target.value }))}
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-neutral-500"
                />
              </div>
              <input
                type="text"
                placeholder="City / Street Delivery Address *"
                value={customer.address}
                onChange={(e) => setCustomer((c) => ({ ...c, address: e.target.value }))}
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-neutral-500"
              />
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                {PAYMENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPaymentMethod(opt.value)}
                    className={`py-1.5 px-2 text-[11px] border transition-colors ${
                      paymentMethod === opt.value
                        ? 'border-[#c9a24d] bg-[#c9a24d]/15 text-[#f3ebd7] font-semibold'
                        : 'border-neutral-800 bg-neutral-900 text-neutral-400 hover:border-neutral-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {orderError && (
              <p className="text-xs text-red-400 bg-red-950/30 border border-red-800/50 px-3 py-2">
                {orderError}
              </p>
            )}

            {/* Totals */}
            <div className="space-y-1 pt-2 border-t border-neutral-800">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatNpr(cartTotalNpr)}</span>
              </div>
              {discountNpr > 0 && (
                <div className="flex items-center justify-between text-xs text-emerald-400">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span className="tabular-nums">−{formatNpr(discountNpr)}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs uppercase tracking-[0.18em] text-neutral-300">Total</span>
                <span className="text-lg font-semibold text-white tabular-nums">
                  {formatNpr(finalTotalNpr)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={submittingOrder}
                onClick={handlePlaceOrder}
                className="w-full py-3 px-5 bg-[#c9a24d] hover:bg-[#d8b463] disabled:opacity-50 text-[#090807] text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{submittingOrder ? 'Placing Order...' : 'Place Order (Save to Store)'}</span>
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-5 bg-white hover:bg-neutral-200 text-neutral-950 text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order via WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={clearCart}
                className="w-full py-1.5 text-xs text-neutral-500 hover:text-neutral-300 transition-colors"
              >
                Clear Shopping Bag
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
