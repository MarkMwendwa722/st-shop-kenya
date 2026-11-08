'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { API_URL } from '@/lib/api';
import { readSession, saveSession } from '@/lib/session';

export default function LoginPage() {
  const router = useRouter();
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (readSession()) router.replace('/');
  }, [router]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setPending(true);
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identity, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; token?: string };
      if (!res.ok || !data.token) throw new Error(data.error || 'Sign-in failed');
      saveSession(data.token);
      router.replace('/');
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Sign-in failed';
      setError(message === 'Failed to fetch' ? 'The shop service is not running.' : message);
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="login-screen">
      <form className="login-card" onSubmit={submit}>
        <img src="/logo.png" alt="ST SHOP KE" width={1014} height={384} />
        <h1>Admin sign in</h1>
        <p>Use your username or email and password.</p>
        {error ? <div className="banner">{error}</div> : null}
        <label>
          Username or email
          <input
            type="text"
            name="identity"
            autoComplete="username"
            required
            value={identity}
            onChange={(event) => setIdentity(event.target.value)}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <button type="submit" disabled={pending}>
          {pending ? 'Checking…' : 'Sign in'}
        </button>
      </form>
    </main>
  );
}
