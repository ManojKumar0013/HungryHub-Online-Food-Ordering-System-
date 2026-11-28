import React, { useState } from 'react';
import { Order, UserProfile } from '../../types';
import { updateDriverStatus } from '../../api';

interface Props {
  orders: Order[];
  profile: UserProfile;
  cities: string[];
  onCompleteDeliveryWithOtp: (id: string, otp: string) => Promise<boolean>;
}
export function DriverDashboard({ orders, profile, cities, onCompleteDeliveryWithOtp }: Props) {
  const [online, setOnline] = useState(
    profile.driverStatus === 'OnDelivery' || (profile.driverStatus === 'Available' && !!profile.serviceCity),
  );
  const [city, setCity] = useState(profile.serviceCity || cities[0] || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const active = orders.filter((o) => o.status === 'Out for Delivery');
  async function toggle() {
    setBusy(true);
    setError('');
    try {
      await updateDriverStatus(profile.id, online ? 'Unavailable' : 'Available', city);
      setOnline(!online);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Availability update failed.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="max-w-3xl mx-auto p-5 space-y-5">
      <header className="rounded-3xl bg-emerald-900 text-white p-6">
        <p>{profile.name}</p>
        <h1 className="font-bold text-3xl">Your deliveries</h1>
        <label className="block mt-3">
          Delivery city{' '}
          <select
            className="bg-white text-black rounded p-1"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            disabled={online || busy}
          >
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <button
          className="mt-4 rounded-full border px-4 py-2"
          disabled={busy || !!active.length}
          onClick={toggle}
        >
          {online ? 'Online · Go offline' : 'Offline · Go online'}
        </button>
      </header>
      {error && <p role="alert">{error}</p>}
      {!active.length && (
        <p>{online ? 'Waiting for a kitchen handover.' : 'Go online to receive a delivery.'}</p>
      )}
      {active.map((order) => (
        <section key={order.id} className="rounded-2xl border p-5 space-y-3">
          <h2 className="font-bold text-xl">
            {order.restaurantName} · {order.id}
          </h2>
          <p>
            {order.customerName}
            <br />
            {order.deliveryAddress.addressLine}, {order.deliveryAddress.city} {order.deliveryAddress.zipCode}
          </p>
          <a className="underline" href={'tel:' + order.customerPhone}>
            Call customer
          </a>
          <p>
            {order.paymentMethod === 'COD'
              ? 'Collect ₹' + order.total.toFixed(2) + ' in cash before handover.'
              : 'Paid online.'}
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setError('');
              const otp = String(new FormData(e.currentTarget).get('otp'));
              try {
                if (!(await onCompleteDeliveryWithOtp(order.id, otp)))
                  setError('Delivery could not be confirmed. Check the code and try again.');
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              Customer’s delivery code{' '}
              <input
                className="border rounded p-2 w-24"
                name="otp"
                inputMode="numeric"
                pattern="[0-9]{4}"
                maxLength={4}
                required
              />
            </label>
            <button className="hh-primary" disabled={busy}>
              Confirm handover
            </button>
          </form>
        </section>
      ))}
      <p>Completed deliveries · {orders.filter((o) => o.status === 'Delivered').length}</p>
    </main>
  );
}
