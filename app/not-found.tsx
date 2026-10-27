import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="container not-found">
      <span className="category-label">404 · PAGE NOT FOUND</span>
      <h1>That page went exploring.</h1>
      <p style={{ color: '#71808d', fontSize: 12 }}>
        The page may have moved, or the address may be incorrect.
      </p>
      <Link className="btn btn-blue" href="/">
        Return to Zentora <ArrowRight size={14} />
      </Link>
    </main>
  );
}
