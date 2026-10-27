'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="container not-found">
      <span className="category-label">ERROR</span>
      <h1 style={{ fontSize: 34 }}>Something went wrong</h1>
      <p style={{ color: '#71808d', fontSize: 12 }}>
        This part of the app hit an error. The rest of the app is still running.
      </p>
      {process.env.NODE_ENV !== 'production' && (
        <pre
          style={{
            overflowX: 'auto',
            background: '#f1f4f7',
            padding: 12,
            borderRadius: 8,
            fontSize: 11,
            textAlign: 'left',
            maxWidth: 640,
            margin: '0 auto 18px',
          }}
        >
          {error.message}
        </pre>
      )}
      <button type="button" onClick={reset} className="btn btn-blue">
        Try again
      </button>
    </main>
  );
}
