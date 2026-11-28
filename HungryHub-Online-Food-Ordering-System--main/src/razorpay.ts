import type { PaymentProof, Session } from './api';
import type { UserProfile } from './types';

interface Options {
  key: string;
  amount: number;
  currency: string;
  name: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  handler: (proof: PaymentProof) => void;
  modal: { ondismiss: () => void };
  theme: { color: string };
}
declare global {
  interface Window {
    Razorpay?: new (options: Options) => { open(): void };
  }
}

let loading: Promise<void> | undefined;
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (!loading)
    loading = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      const fail = () => {
        clearTimeout(timer);
        script.remove();
        loading = undefined;
        reject(new Error('Razorpay Checkout could not load. Retry when connected.'));
      };
      const timer = window.setTimeout(fail, 15000);
      script.onload = () => {
        clearTimeout(timer);
        window.Razorpay ? resolve() : fail();
      };
      script.onerror = fail;
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      document.head.appendChild(script);
    });
  return loading;
}
export async function openPayment(s: Session, user: UserProfile) {
  await loadCheckout();
  return new Promise<PaymentProof>((resolve, reject) => {
    const widget = new window.Razorpay!({
      key: s.keyId,
      amount: s.amount,
      currency: s.currency,
      order_id: s.gatewayOrder,
      name: 'HungryHub',
      prefill: { name: user.name, email: user.email, contact: user.phone },
      theme: { color: '#bf4b00' },
      handler: resolve,
      modal: { ondismiss: () => reject(new Error('Payment window closed. You can retry this checkout.')) },
    });
    widget.open();
  });
}
