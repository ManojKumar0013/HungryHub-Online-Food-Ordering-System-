import { useState } from 'react';
import { Check, MapPin, Search, X } from 'lucide-react';
import { CustomerDialog } from './CustomerDialog';
import './city-picker.css';

export function CityPicker({ locations, selected, onSelect, onClose }: {
  locations: { name: string; count: number }[]; selected: string;
  onSelect: (name: string) => void; onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const result = locations.filter(l => l.name.toLowerCase().includes(query.trim().toLowerCase()));
  return <CustomerDialog label="city-title" onClose={onClose} className="city-dialog">
    <div className="city-head"><h2 id="city-title">Browse by location</h2><button aria-label="Close locations" onClick={onClose}><X size={19}/></button></div>
    <label className="city-search"><Search size={18}/><input autoFocus type="search" aria-label="Search cities" placeholder="Search cities" value={query} onChange={e => setQuery(e.target.value)}/></label>
    <div className="city-list">{result.map(({name, count}) =>
      <button key={name} aria-pressed={name === selected} onClick={() => { onSelect(name); onClose(); }}>
        <MapPin size={20}/><span><strong>{name}</strong><small>{count} {count === 1 ? 'restaurant' : 'restaurants'}</small></span>
        {name === selected && <Check size={18}/>}
      </button>)}
      {!result.length && <p role="status">No cities match “{query}”. <button onClick={() => setQuery('')}>Clear search</button></p>}
    </div>
  </CustomerDialog>;
}
