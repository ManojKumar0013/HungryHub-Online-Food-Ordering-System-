import React, { useRef, useState } from 'react';
import { X, Truck, Check, Package } from 'lucide-react';
import { CartItem, Coupon, Order, Restaurant, UserProfile } from '../../types';
import * as api from '../../api';
import { openPayment } from '../../razorpay';

type Props = {
  restaurant?: Restaurant;
  cartItems: CartItem[];
  user: UserProfile;
  appliedCoupon: Coupon | null;
  onClose: () => void;
  onPlaced: (order: Order) => void;
  onTrack: (order: Order) => void;
};
export function CheckoutModal({
  restaurant,
  cartItems,
  user,
  appliedCoupon,
  onClose,
  onPlaced,
  onTrack,
}: Props) {
  const saved = user.addresses.find((a) => a.isDefault) || user.addresses[0];
  const [address, setAddress] = useState({
    addressLine: saved?.addressLine || '',
    city: restaurant?.city || saved?.city || '',
    zipCode: saved?.zipCode || '',
  });
  const [method, setMethod] = useState<'COD' | 'Razorpay'>('Razorpay');
  const [receipt, setReceipt] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const lock = useRef(false);
  const storage = 'hungryhub:checkout:' + user.id;
  const [pending, setPending] = useState<api.CheckoutInput | null>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(storage) || 'null');
    } catch {
      return null;
    }
  });
  const subtotal = cartItems.reduce((sum, line) => sum + Math.round(line.itemTotal * 100), 0);
  const discount =
    appliedCoupon && subtotal >= Math.round(appliedCoupon.minOrder * 100)
      ? Math.min(
          Math.round((subtotal * appliedCoupon.discountPercent) / 100),
          Math.round(appliedCoupon.maxDiscount * 100),
        )
      : 0;
  const total =
    subtotal +
    Math.round(subtotal * 0.09) +
    (restaurant?.isFreeDelivery || subtotal > 35000 ? 0 : 3000) -
    discount;
  const displayAmount = ((pending?.expectedAmount ?? total) / 100).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
  });
  async function finish(id: string) {
    const order = await api.getOrder(id);
    sessionStorage.removeItem(storage);
    setReceipt(order);
    setPending(null);
    onPlaced(order);
  }
  async function submit(statusOnly = false) {
    if (lock.current) return;
    lock.current = true;
    setError('');
    setBusy(statusOnly ? 'Checking payment…' : 'Preparing checkout…');
    try {
      if (statusOnly && pending) {
        const result = await api.checkoutStatus(pending.key);
        if (result.confirmed) await finish(result.orderId);
        else setError('Payment is awaiting confirmation. If you completed payment, check again shortly.');
        return;
      }
      const input: api.CheckoutInput = pending || {
        key: crypto.randomUUID(),
        address,
        method,
        coupon: appliedCoupon?.code,
        expectedAmount: total,
        items: cartItems.map((i) => ({
          itemId: i.food.id,
          quantity: i.quantity,
          variantId: i.selectedVariant?.id,
          toppingIds: (i.selectedToppings || []).map((t) => t.id),
          notes: i.specialInstructions,
        })),
      };
      sessionStorage.setItem(storage, JSON.stringify(input));
      setPending(input);
      if (pending) {
        try {
          const status = await api.checkoutStatus(input.key);
          if (status.confirmed) {
            await finish(status.orderId);
            return;
          }
        } catch (e) {
          if (!(e instanceof Error && e.message === 'Checkout not found.')) throw e;
        }
      }
      const session = await api.checkout(input);
      if (!session.confirmed) {
        setBusy('Waiting for Razorpay…');
        const proof = await openPayment(session, user);
        setBusy('Confirming payment…');
        await api.verifyPayment(proof);
      }
      await finish(session.orderId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Checkout could not finish.');
    } finally {
      lock.current = false;
      setBusy('');
    }
  }
  return (
    <div className="hh-overlay">
      <section role="dialog" aria-modal="true" aria-labelledby="checkout-title" className="hh-sheet">
        <button className="hh-close" aria-label="Close checkout" disabled={!!busy} onClick={onClose}>
          <X />
        </button>
        {receipt ? (
          <div role="status">
            <div className="hh-road" aria-hidden="true">
              <Package className="hh-parcel" />
              <Truck className="hh-truck" />
              <Check className="hh-tick" />
            </div>
            <h2 id="checkout-title">Order placed</h2>
            <p>
              {receipt.id} · {receipt.restaurantName}
            </p>
            <p>
              {receipt.paymentMethod === 'COD' ? 'Pay on delivery' : 'Test payment confirmed'} · ₹
              {receipt.total.toFixed(2)}
            </p>
            <button className="hh-primary" onClick={() => onTrack(receipt)}>
              Track order
            </button>
          </div>
        ) : (
          <>
            <h2 id="checkout-title">{pending ? 'Resume checkout' : 'Delivery & payment'}</h2>
            {pending ? (
              <>
                <p>
                  {pending.address.addressLine}, {pending.address.city} {pending.address.zipCode}
                </p>
                <p>
                  {pending.method === 'COD' ? 'Cash on delivery' : 'Razorpay test checkout'} · {displayAmount}
                </p>
              </>
            ) : (
              <form
                id="hh-checkout"
                onSubmit={(e) => {
                  e.preventDefault();
                  void submit();
                }}
              >
                <label>
                  Delivery address
                  <input
                    autoComplete="street-address"
                    required
                    minLength={5}
                    maxLength={150}
                    value={address.addressLine}
                    onChange={(e) => setAddress({ ...address, addressLine: e.target.value })}
                  />
                </label>
                <label>
                  City
                  <input
                    autoComplete="address-level2"
                    required
                    maxLength={50}
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  />
                </label>
                <label>
                  PIN code
                  <input
                    autoComplete="postal-code"
                    inputMode="numeric"
                    required
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={address.zipCode}
                    onChange={(e) => setAddress({ ...address, zipCode: e.target.value })}
                  />
                </label>
                <label>
                  Payment method
                  <select value={method} onChange={(e) => setMethod(e.target.value as typeof method)}>
                    <option value="Razorpay">Razorpay · Test mode</option>
                    <option value="COD">Cash on delivery</option>
                  </select>
                </label>
                {method === 'Razorpay' && (
                  <p>Use test payment details in Razorpay Checkout. No money moves.</p>
                )}
              </form>
            )}
            {error && <p role="alert">{error}</p>}
            {pending ? (
              <>
                <button className="hh-primary" disabled={!!busy} onClick={() => submit()}>
                  {busy || 'Continue checkout'}
                </button>
                <button className="hh-link" disabled={!!busy} onClick={() => submit(true)}>
                  Check order status
                </button>
                <button
                  className="hh-link"
                  disabled={!!busy}
                  onClick={async () => {
                    if (lock.current) return;
                    lock.current = true;
                    setBusy('Checking checkout…');
                    try {
                      let status;
                      try {
                        status = await api.checkoutStatus(pending.key);
                      } catch (e) {
                        if (!(e instanceof Error && e.message === 'Checkout not found.')) throw e;
                      }
                      if (status?.confirmed) await finish(status.orderId);
                      else if (
                        window.confirm(
                          'Start a different checkout? If you already submitted payment, keep this reference and check its status.',
                        )
                      ) {
                        sessionStorage.removeItem(storage);
                        setPending(null);
                        setError('');
                        if (!cartItems.length) onClose();
                      }
                    } catch (e) {
                      setError(e instanceof Error ? e.message : 'Try again.');
                    } finally {
                      lock.current = false;
                      setBusy('');
                    }
                  }}
                >
                  Change checkout details
                </button>
              </>
            ) : (
              <button className="hh-primary" form="hh-checkout" disabled={!!busy || !cartItems.length}>
                {busy || (method === 'COD' ? 'Place cash order · ' : 'Pay in test mode · ') + displayAmount}
              </button>
            )}
          </>
        )}
      </section>
    </div>
  );
}
