import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { login, register } from '../../api';
import type { UserProfile } from '../../types';
import './AuthModal.css';

type Mode = 'login' | 'signup';

interface Props {
  initialMode: Mode;
  onClose: () => void;
  onSuccess: (profile: UserProfile) => void;
}

export function AuthModal({ initialMode, onClose, onSuccess }: Props) {
  const [mode, setMode] = useState(initialMode);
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

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const field = (key: string) => String(fields.get(key) || '');
    setBusy(true);
    setError('');
    try {
      const { user } = signup
        ? await register({
            role: 'customer', name: field('name'), phone: field('phone'),
            email: field('email'), password: field('password'),
          })
        : await login(field('email'), field('password'));
      onSuccess(user);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="account-dialog" data-mode={mode} aria-labelledby="auth-title"
      onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
      <div className="account-layout">
        <div className="account-fields">
          <h2 id="auth-title" ref={title} tabIndex={-1}>{signup ? 'Create an account' : 'Welcome back'}</h2>
          <p>{signup ? 'Use your delivery contact details.' : 'Sign in with your HungryHub account.'}</p>
          <form key={mode} onSubmit={submit}>
            {signup && <>
              <label>Full name<input name="name" autoComplete="name" maxLength={80} required /></label>
              <label>Phone number<input name="phone" type="tel" autoComplete="tel" maxLength={20} required /></label>
            </>}
            <label>Email<input name="email" type="email" autoComplete={signup ? 'email' : 'username'} maxLength={100} required /></label>
            <label>Password<input name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'}
              minLength={signup ? 10 : 1} aria-describedby={signup ? 'auth-password-help' : undefined} required /></label>
            {signup && <small id="auth-password-help">Use at least 10 characters.</small>}
            {error && <p role="alert">{error}</p>}
            <button className="account-submit" disabled={busy}>
              {busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'} <ArrowRight size={17} aria-hidden="true" />
            </button>
          </form>
        </div>
        <aside className="account-cover">
          <span className="account-wordmark">HungryHub<span aria-hidden="true">.</span></span>
          <div>
            <h3>{signup ? 'Already a member?' : 'New to HungryHub?'}</h3>
            <button type="button" className="account-switch" disabled={busy} onClick={() => {
              setError('');
              setMode(signup ? 'login' : 'signup');
            }}>{signup ? 'Sign in instead' : 'Create an account'} <ArrowRight size={16} aria-hidden="true" /></button>
          </div>
        </aside>
        <button className="account-close" type="button" aria-label="Close account form" disabled={busy} onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </dialog>
  );
}
