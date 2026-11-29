import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { login, register, recoveryOptions, requestResetCode, resetPassword } from '../../api';
import type { UserProfile } from '../../types';
import './AuthModal.css';

type Mode = 'login' | 'signup';

interface Props {
  initialMode: Mode;
  onClose: () => void;
  onSuccess: (profile: UserProfile) => void;
}

export function AuthModal({ initialMode, onClose, onSuccess }: Props) {
  const [mode, setMode] = useState<Mode | 'recovery' | 'save'>(initialMode);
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
            role: 'customer', name: field('name'), phone: field('phone'),
            email: field('email'), password: field('password'),
          })
        : await login(field('email'), field('password'));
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
      <div className="account-layout">
        <div className="account-fields">
          <h2 id="auth-title" ref={title} tabIndex={-1}>{{
            login: 'Welcome back', signup: 'Create an account', recovery: 'Reset your password', save: 'Save your recovery code',
          }[mode]}</h2>
          <p>{{ login: 'Sign in with your HungryHub account.', signup: 'Use your delivery contact details.',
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
          </div> : <form key={mode} onSubmit={submit}>
            {signup && <>
              <label>Full name<input name="name" autoComplete="name" maxLength={80} required /></label>
              <label>Phone number<input name="phone" type="tel" autoComplete="tel" maxLength={20} required /></label>
            </>}
            <label>Email<input name="email" type="email" autoComplete={signup ? 'email' : 'username'} maxLength={100}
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
              {busy ? 'Please wait…' : signup ? 'Create account' : mode === 'recovery' ? 'Reset password' : 'Sign in'} <ArrowRight size={17} aria-hidden="true" />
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
        <button className="account-close" type="button" aria-label="Close account form" disabled={busy} onClick={close}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </dialog>
  );
}
