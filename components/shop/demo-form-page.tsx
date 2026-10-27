'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Field } from './field';

export function DemoFormPage({ register = false }: { register?: boolean }) {
  const [submitted, setSubmitted] = useState(false);
  return (
    <main className="container page-main">
      <div className="auth-wrap">
        <div className="form-card">
          <span
            className="eyebrow"
            style={{ background: '#edf5f9', color: '#1b638c', border: 'none' }}
          >
            <ShieldCheck size={13} /> DEMO ACCOUNT
          </span>
          <h1 style={{ fontSize: 25, marginBottom: 4 }}>
            {register ? 'Create your account' : 'Welcome back'}
          </h1>
          <p style={{ fontSize: 11, color: '#788794', marginTop: 0 }}>
            This form is a frontend demo — no account is created or authenticated.
          </p>
          {submitted ? (
            <div className="confirm-box">
              <CheckCircle2 size={20} /> Demo form complete. Authentication is not connected.
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
            >
              <div className="form-grid">
                {register && (
                  <Field name="name" label="Full name" required placeholder="Your name" />
                )}
                <Field
                  name="email"
                  label="Email address"
                  type="email"
                  required
                  placeholder="you@example.com"
                />
                <Field
                  name="password"
                  label="Password"
                  type="password"
                  required
                  placeholder="At least 8 characters"
                  full
                />
              </div>
              <button
                className="btn btn-blue"
                style={{ marginTop: 16 }}
                type="submit"
                data-testid="button-submit-account"
              >
                {register ? 'Create demo account' : 'Sign in demo'} <ArrowRight size={14} />
              </button>
            </form>
          )}
          <p className="auth-switch">
            {register ? 'Already have an account?' : 'New to Zentora?'}{' '}
            <Link href={register ? '/account/login' : '/account/register'}>
              {register ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
