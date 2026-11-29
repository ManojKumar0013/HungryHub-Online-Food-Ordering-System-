import { Check } from 'lucide-react';
import './truck.css';

export function TruckConfirmation({ confirmed, label, busy, retry }: {
  confirmed: boolean; label: string; busy: boolean; retry?: () => void;
}) {
  return <div className={'truck-confirm' + (confirmed ? ' confirmed' : '')}>
    <button className="truck-action" type={confirmed || retry ? 'button' : 'submit'} form={retry || confirmed ? undefined : 'hh-checkout'}
      disabled={busy || confirmed} onClick={retry} aria-label={confirmed ? 'Order placed' : label}>
      <span className="truck-surface">
        <span className="truck-start" aria-hidden="true">{confirmed ? 'Complete order' : label}</span>
        <span className="truck-finish" aria-hidden="true">Order placed <Check size={18}/></span>
      </span>
      <span className="truck-street" aria-hidden="true">
        <span className="truck-vehicle">
          <i className="truck-box"/><i className="truck-cargo"/><i className="truck-cab"/>
          <i className="truck-tyre rear"/><i className="truck-tyre front"/>
        </span>
      </span>
    </button>
  </div>;
}
