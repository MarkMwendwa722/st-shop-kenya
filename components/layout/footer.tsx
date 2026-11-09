import Link from 'next/link';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="brand" href="/">
              <img src="/logo.png" alt="ST SHOP KE" className="brand-logo" width={1014} height={384} />
            </Link>
            <p>
              Elevating you with quality &amp; style. Shop appliances, agriculture equipment,
              bikes, tablets and home goods with a friendly Nairobi team behind every order.
            </p>
            <a href="tel:+254790859923">+254 790 859 923</a>
            <p>
              New Al Noor Exhibition, 2nd Floor, Shop C10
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
            <Link href="/about">About ST SHOP</Link>
            <Link href="/returns">Returns & refunds</Link>
            <Link href="/terms">Terms & conditions</Link>
            <Link href="/privacy">Privacy policy</Link>
          </div>
        </div>
        <div className="footer-bottom">
          © 2025 ST SHOP Kenya · Locally rooted in Nairobi, delivering across Kenya.
        </div>
      </div>
    </footer>
  );
}
