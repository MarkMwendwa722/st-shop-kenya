import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="brand" href="/">
              <span className="brand-mark">
                <ShoppingBag size={21} />
              </span>
              <span>
                <span className="brand-name" style={{ color: 'white' }}>
                  Zentora.
                </span>
                <span className="brand-sub" style={{ color: '#aebdc9' }}>
                  Everyday essentials · KE
                </span>
              </span>
            </Link>
            <p>
              Practical finds for real life. Shop appliances, agriculture equipment, bikes, tablets
              and home goods with a friendly Nairobi team behind every order.
            </p>
            <a href="tel:+254795974591">+254 795 974 591</a>
            <p>
              Accra Towers, 5th Floor, Shop B12
              <br />
              Nairobi CBD, Kenya
            </p>
          </div>
          <div>
            <h4>SHOP</h4>
            <Link href="/products">All products</Link>
            <Link href="/deals">Deals & offers</Link>
            <Link href="/new-arrivals">New arrivals</Link>
            <Link href="/best-sellers">Best sellers</Link>
            <Link href="/category/agriculture">Agricultural finds</Link>
            <Link href="/category/android-tablets">Tablets & electronics</Link>
          </div>
          <div>
            <h4>YOUR ACCOUNT</h4>
            <Link href="/account">My account</Link>
            <Link href="/track-order">Track orders</Link>
            <Link href="/cart">Shopping cart</Link>
            <Link href="/checkout">Direct checkout</Link>
            <Link href="/account/wishlist">Saved wishlist</Link>
          </div>
          <div>
            <h4>HERE TO HELP</h4>
            <Link href="/help">Help center</Link>
            <Link href="/contact">Contact us</Link>
            <Link href="/about">About Zentora</Link>
            <Link href="/returns">Returns & refunds</Link>
            <Link href="/terms">Terms & conditions</Link>
            <Link href="/privacy">Privacy policy</Link>
          </div>
        </div>
        <div className="footer-bottom">
          © 2025 Zentora Kenya · Locally rooted in Nairobi, delivering across Kenya.
        </div>
      </div>
    </footer>
  );
}
