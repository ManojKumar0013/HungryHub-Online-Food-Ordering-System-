import React, { useState } from 'react';
import { X } from 'lucide-react';
import { login, register } from '../../api';
import { UserProfile } from '../../types';

interface Props {
  initialMode: 'login' | 'signup';
  onClose: () => void;
  onSuccess: (profile: UserProfile) => void;
}
export function AuthModal({ initialMode, onClose, onSuccess }: Props) {
  const [mode, setMode] = useState(initialMode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const signup = mode === 'signup';
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fields = new FormData(e.currentTarget);
    const field = (key: string) => String(fields.get(key) || '');
    setBusy(true);
    setError('');
    try {
      const { user } = signup
        ? await register({
            role: 'customer',
            name: field('name'),
            phone: field('phone'),
            email: field('email'),
            password: field('password'),
          })
        : await login(field('email'), field('password'));
      onSuccess(user);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="hh-overlay">
      <section className="hh-sheet" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="hh-close" aria-label="Close sign in" disabled={busy} onClick={onClose}>
          <X />
        </button>
        <h2 id="auth-title">{signup ? 'Create your customer account' : 'Sign in to HungryHub'}</h2>
        <p>
          {signup
            ? 'Use your delivery contact number.'
            : 'Use your customer, kitchen, rider, or administrator account.'}
        </p>
        <form onSubmit={submit}>
          {signup && (
            <>
              <label>
                Full name
                <input name="name" autoComplete="name" maxLength={80} required />
              </label>
              <label>
                Phone number
                <input name="phone" type="tel" autoComplete="tel" maxLength={20} required />
              </label>
            </>
          )}
          <label>
            Email
            <input name="email" autoComplete="username" type="email" required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={signup ? 'new-password' : 'current-password'}
              minLength={signup ? 10 : 1}
              required
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="hh-primary" disabled={busy}>
            {busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <button
          className="hh-link"
          disabled={busy}
          onClick={() => {
            setMode(signup ? 'login' : 'signup');
            setError('');
          }}
        >
          {signup ? 'Already registered? Sign in' : 'New customer? Create an account'}
        </button>
      </section>
    </div>
  );
}
