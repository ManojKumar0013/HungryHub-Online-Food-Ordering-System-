import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Bike, ChefHat, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { login, register, recoveryOptions, requestResetCode, resetPassword } from '../../api';
import type { UserProfile, UserRole } from '../../types';
import './AuthModal.css';

type Mode = 'login' | 'signup';

const portals = {
  customer: { label: 'Customer', icon: ShoppingBag, login: 'Track your orders and manage delivery addresses.', signup: 'Set up your first delivery address.' },
  staff: { label: 'Kitchen staff', icon: ChefHat, login: 'Open your restaurant’s orders and menu.', signup: 'Use your restaurant invitation to join its kitchen.' },
  driver: { label: 'Delivery partner', icon: Bike, login: 'View assigned deliveries and update your availability.', signup: 'Register your vehicle and the city where you deliver.' },
  admin: { label: 'Administrator', icon: ShieldCheck, login: 'Open the HungryHub administration dashboard.', signup: 'Use your administrator invitation to register with your operations team.' },
} satisfies Record<UserRole, { label: string; icon: typeof Bike; login: string; signup: string }>;

interface Props {
  initialMode: Mode;
  onClose: () => void;
  onSuccess: (profile: UserProfile) => void;
}

export function AuthModal({ initialMode, onClose, onSuccess }: Props) {
  const [mode, setMode] = useState<Mode | 'recovery' | 'save'>(initialMode);
  const [role, setRole] = useState<UserRole>('customer');
  const [vehicle, setVehicle] = useState('Motorcycle');
  const portal = portals[role];
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');
  const [enrollment, setEnrollment] = useState<{ user: UserProfile; code: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const signup = mode === 'signup';

  useEffect(() => {
    const modal = dialog.current!;
    const opener = document.activeElement;
    modal.showModal();
    return () => {
      modal.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, [mode]);

  useEffect(() => {
    if (mode !== 'recovery') return;
    let active = true;
    recoveryOptions().then(options => { if (active) setEmailEnabled(options.email); })
      .catch(() => { if (active) setEmailEnabled(false); });
    return () => { active = false; };
  }, [mode]);

  function changeMode(next: typeof mode) {
    setError('');
    setNotice('');
    setMode(next);
  }

  function close() {
    if (enrollment) onSuccess(enrollment.user);
    else onClose();
  }

  async function emailCode() {
    setBusy(true);
    setError('');
    setNotice('');
    try { setNotice((await requestResetCode(email)).message); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Please try again.'); }
    finally { setBusy(false); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const field = (key: string) => String(fields.get(key) || '');
    setBusy(true);
    setError('');
    try {
      if (mode === 'recovery') {
        if (field('password') !== field('confirm')) throw new Error('Enter the same new password in both fields.');
        await resetPassword(email, field('code'), field('password'));
        changeMode('login');
        setNotice('Password changed. Sign in with your new password.');
        return;
      }
      const result = signup
        ? await register({
            role, invitation: role === 'customer' ? undefined : field('invitation').trim(),
            ...(role === 'customer' && { addressLine: field('addressLine'), city: field('city'), zipCode: field('zipCode') }),
            ...(role === 'staff' && { designation: field('designation') }),
            ...(role === 'driver' && { vehicleType: vehicle, vehicleNumber: field('vehicleNumber'), serviceCity: field('serviceCity') }),
            ...(role === 'admin' && { team: field('team') }),
            name: field('name'), phone: field('phone'),
            email: field('email'), password: field('password'),
          })
        : await login(field('email'), field('password'), role);
      if (result.recoveryCode) {
        setEnrollment({ user: result.user, code: result.recoveryCode });
        changeMode('save');
      } else onSuccess(result.user);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="account-dialog" data-mode={mode} aria-labelledby="auth-title"
      onCancel={event => { event.preventDefault(); if (!busy) close(); }}>
      <header className="account-header">
        {(mode === 'login' || signup) && <fieldset className="account-portals" disabled={busy}>
          <legend>Select portal</legend>
          <div>{(Object.keys(portals) as UserRole[]).map(key => {
            const { icon: Icon, label } = portals[key];
            return <button key={key} type="button" aria-pressed={role === key} onClick={() => {
              if (role === key) return;
              setRole(key); setEmail(''); setError(''); setNotice(''); setVehicle('Motorcycle');
            }}><Icon size={17} aria-hidden="true" />{label}</button>;
          })}</div>
        </fieldset>}
        {(mode === 'login' || signup) && <div className="account-mobile-modes" aria-label="Account action">
          <button type="button" disabled={busy} aria-pressed={!signup} onClick={() => changeMode('login')}>Sign in</button>
          <button type="button" disabled={busy} aria-pressed={signup} onClick={() => changeMode('signup')}>Sign up</button>
        </div>}
        <button className="account-close" type="button" aria-label="Close account form" disabled={busy} onClick={close}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>
      <div className="account-layout">
        <div className="account-fields">
          <h2 id="auth-title" ref={title} tabIndex={-1}>{{
            login: portal.label + ' sign in', signup: portal.label + ' sign up', recovery: 'Reset your password', save: 'Save your recovery code',
          }[mode]}</h2>
          <p>{{ login: portal.login, signup: portal.signup,
            recovery: emailEnabled ? 'Use your saved code or request a temporary code by email.' : 'Enter your saved recovery code. If you don’t have one, ask the HungryHub operator for a temporary code.',
            save: 'Store this one-time code in your password manager. You can use it if you forget your password.',
          }[mode]}</p>
          {mode === 'save' && enrollment ? <div className="account-backup">
            <code aria-label="Your recovery code">{enrollment.code}</code>
            <button type="button" className="account-link" onClick={async () => {
              try { await navigator.clipboard.writeText(enrollment.code); setNotice('Code copied.'); }
              catch { setNotice('Select the code above and copy it.'); }
            }}>Copy code</button>
            {notice && <small role="status">{notice}</small>}
            <button type="button" className="account-submit" onClick={close}>Continue to HungryHub <ArrowRight size={17}/></button>
          </div> : <form key={mode + role} onSubmit={submit}>
            {signup && <>
              <label>Full name<input name="name" autoComplete="name" maxLength={80} required /></label>
              <label>Phone number<input name="phone" type="tel" autoComplete="tel" maxLength={20} required /></label>
            </>}
            {signup && role === 'customer' && <>
              <label>Delivery address<input name="addressLine" autoComplete="street-address" maxLength={150} required /></label>
              <label>Delivery city<input name="city" autoComplete="address-level2" maxLength={50} required /></label>
              <label>PIN code<input name="zipCode" autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required /></label>
            </>}
            {signup && role === 'staff' && <label>Kitchen position<input name="designation" placeholder="e.g. Shift supervisor" maxLength={40} required /></label>}
            {signup && role === 'driver' && <>
              <label>Service city<input name="serviceCity" maxLength={50} required /></label>
              <label>Vehicle type<select name="vehicleType" value={vehicle} onChange={e => setVehicle(e.target.value)}>
                <option>Motorcycle</option><option>Scooter</option><option>Bicycle</option><option>Car</option>
              </select></label>
              {vehicle !== 'Bicycle' && <label>Vehicle registration<input name="vehicleNumber" maxLength={20} required /></label>}
            </>}
            {signup && role === 'admin' && <label>Operations team<input name="team" placeholder="e.g. Restaurant operations" maxLength={60} required /></label>}
            {signup && role !== 'customer' && <label>Invitation code<input name="invitation" spellCheck={false} autoCapitalize="none"
              autoComplete="off" required /><small>Use the code issued by your HungryHub operator for this email and portal.</small></label>}
            <label>{role === 'customer' ? 'Email' : 'Account email'}<input name="email" type="email" autoComplete={signup ? 'email' : 'username'} maxLength={100}
              value={email} onChange={e => setEmail(e.target.value)} required /></label>
            {mode === 'recovery' && <>
              {emailEnabled && <button className="account-link" type="button" disabled={busy || !email.trim()} onClick={emailCode}>Email me a code</button>}
              <label>Recovery code<input name="code" autoComplete="one-time-code" spellCheck={false} maxLength={80} required /></label>
            </>}
            <label>{mode === 'recovery' ? 'New password' : 'Password'}<input name="password" type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'login' ? 1 : 8}
              aria-describedby={mode === 'login' ? undefined : 'auth-password-help'} required /></label>
            {mode !== 'login' && <small id="auth-password-help">Use at least 8 characters.</small>}
            {mode === 'recovery' && <label>Confirm new password<input name="confirm" type="password" autoComplete="new-password" required /></label>}
            {mode === 'login' && <button className="account-link" type="button" disabled={busy} onClick={() => changeMode('recovery')}>Forgot password?</button>}
            {error && <p role="alert">{error}</p>}
            {notice && <p role="status">{notice}</p>}
            <button className="account-submit" disabled={busy}>
              {busy ? 'Please wait…' : signup ? 'Create ' + portal.label.toLowerCase() + ' account' : mode === 'recovery' ? 'Reset password' : 'Sign in to ' + portal.label.toLowerCase() + ' portal'} <ArrowRight size={17} aria-hidden="true" />
            </button>
          </form>}
        </div>
        <aside className="account-cover">
          <span className="account-wordmark">HungryHub<span aria-hidden="true">.</span></span>
          {mode !== 'save' && <div>
            <h3>{signup ? 'Already a member?' : mode === 'recovery' ? 'Remembered it?' : 'New to HungryHub?'}</h3>
            <button type="button" className="account-switch" disabled={busy} onClick={() => changeMode(mode === 'login' ? 'signup' : 'login')}>
              {mode === 'login' ? 'Create an account' : 'Sign in instead'} <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>}
        </aside>

      </div>
    </dialog>
  );
}
