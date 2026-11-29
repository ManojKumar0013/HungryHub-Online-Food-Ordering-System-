import { Bike, Check, ChefHat, ClipboardCheck, Clock, CookingPot, House, MapPin, PackageCheck, Phone, Store, X } from 'lucide-react';
import { Order } from '../../types';
import { CustomerDialog } from '../CustomerDialog';
import './tracking.css';

const stages = [
  { name: 'Placed', icon: ClipboardCheck, title: 'Order received', description: 'Your order is in the restaurant’s queue.' },
  { name: 'Preparing', icon: ChefHat, title: 'The kitchen has started', description: 'The team is preparing the ingredients for your order.' },
  { name: 'Cooking', icon: CookingPot, title: 'On the stove', description: 'The kitchen is cooking your dishes.' },
  { name: 'Packed', icon: PackageCheck, title: 'Packed for pickup', description: 'Your order is ready for the handover to a rider.' },
  { name: 'Out for Delivery', icon: Bike, title: 'On the way to you', description: 'Your rider has collected your order.' },
  { name: 'Delivered', icon: House, title: 'Your order has arrived', description: 'Delivery is complete. Your receipt is below.' },
] as const;
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const placedAt = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });

export function OrderTrackingModal({ order, onClose }: { order: Order | null; onClose: () => void }) {
  if (!order) return null;
  const current = stages.findIndex(s => s.name === order.status);
  const stage = stages[current];
  const StatusIcon = stage?.icon ?? X;
  const onRoad = order.status === 'Out for Delivery';
  const cashDue = order.paymentMethod === 'COD' && order.paymentStatus === 'Pending' && order.status !== 'Cancelled';
  const payment = cashDue ? 'Due on delivery' : order.paymentStatus === 'Pending' ? 'Payment pending' : order.paymentStatus;
  const address = [order.deliveryAddress?.addressLine, order.deliveryAddress?.city, order.deliveryAddress?.zipCode].filter(Boolean).join(', ');
  const placed = new Date(order.createdAt);

  return (
    <CustomerDialog label="tracking-title" onClose={onClose} className="tracking-dialog">
      <header className="track-head">
        <div className="track-top"><span>Order tracking · {order.id}</span>
          <button aria-label="Close tracking" onClick={onClose}><X size={20}/></button>
        </div>
        <div className="track-summary" aria-live="polite">
          <span className="track-emblem"><StatusIcon size={31}/></span>
          <div><h2 id="tracking-title">{stage?.title ?? 'Order cancelled'}</h2>
            <p>{stage?.description ?? 'This order is closed.'}</p></div>
        </div>
        <div className="track-meta"><span><Store size={16}/>{order.restaurantName}</span>
          {current >= 0 && current < stages.length - 1 && order.estimatedDeliveryTime &&
            <span><Clock size={16}/>Restaurant estimate · {order.estimatedDeliveryTime}</span>}
        </div>
      </header>
      <div className="track-body">
        {stage && <section><h3>Order progress</h3>
          <ol className="track-stages">
            {stages.map(({name, icon: Icon}, i) => (
              <li key={name} data-passed={i <= current} aria-current={i === current ? 'step' : undefined}>
                <span className="track-marker">{i < current ? <Check size={17}/> : <Icon size={17}/>}</span>
                <span>{name}</span>
              </li>
            ))}
          </ol>
        </section>}
        {address && <section className="track-stop"><MapPin size={20}/><div><h3>Delivery address</h3><p>{address}</p></div></section>}
        {onRoad && <section className="track-handoff">
          {order.driverName && <div className="track-rider"><Bike size={20}/><div><small>Delivery partner</small><strong>{order.driverName}</strong></div>
            {order.driverPhone && <a href={'tel:' + order.driverPhone}><Phone size={15}/>Call rider</a>}</div>}
          {order.otp && <p>Share at handover <strong className="track-code">{order.otp}</strong></p>}
        </section>}
        <section className="track-receipt"><h3>Your receipt</h3>
          {Number.isFinite(placed.getTime()) && <small>Placed {placedAt.format(placed)} IST</small>}
          <ul>{order.items.map(item => <li key={item.id}><span><b>{item.quantity} ×</b> {item.food.name}
            {item.selectedVariant && <small>{item.selectedVariant.name}</small>}</span><span>{money.format(item.itemTotal)}</span></li>)}</ul>
          <dl>{[['Subtotal',order.subtotal],['Delivery',order.deliveryFee],['Tax',order.tax],...(order.discount ? [['Discount',-order.discount]] : [])].map(([label,amount]) =>
            <div key={label}><dt>{label}</dt><dd>{money.format(Number(amount))}</dd></div>)}
            <div className="track-total"><dt>{payment} · {order.paymentMethod}</dt><dd>{money.format(order.total)}</dd></div>
          </dl>
        </section>
      </div>
    </CustomerDialog>
  );
}
