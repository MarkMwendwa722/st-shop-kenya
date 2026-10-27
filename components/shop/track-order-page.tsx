'use client';

import { useState } from 'react';
import { ArrowRight, Check, Truck } from 'lucide-react';
import { Field } from './field';

export function TrackOrderPage() {
  const [tracked, setTracked] = useState(false);
  return (
    <main className="container page-main">
      <div className="info-page">
        <span
          className="eyebrow"
          style={{ background: '#edf5f9', color: '#1b638c', border: 'none' }}
        >
          <Truck size={13} /> ORDER SUPPORT
        </span>
        <h1>Track your order</h1>
        <p>
          Enter your order reference and the phone or email used at checkout. This demo shows a
          sample timeline only.
        </p>
        <form
          className="track-form"
          onSubmit={(e) => {
            e.preventDefault();
            setTracked(true);
          }}
        >
          <Field name="order-ref" label="Order number" required placeholder="e.g. ZT-52481" />
          <Field name="phone-email" label="Phone or email" required placeholder="+254 7xx or email" />
          <button className="btn btn-blue" type="submit" data-testid="button-track-order">
            Track order <ArrowRight size={14} />
          </button>
        </form>
        {tracked && (
          <div className="timeline">
            {['Order placed', 'Confirmed', 'Processing', 'Out for delivery', 'Delivered'].map(
              (step, index) => (
                <div className="timeline-step" key={step}>
                  <span className={index === 0 ? 'timeline-dot active' : 'timeline-dot'}>
                    {index === 0 ? <Check size={12} /> : index + 1}
                  </span>
                  <strong>{step}</strong>
                  <small>
                    {index === 0
                      ? 'Demo status · ST SHOP order received'
                      : 'Status updates will be confirmed by our team'}
                  </small>
                </div>
              ),
            )}
          </div>
        )}
      </div>
    </main>
  );
}
