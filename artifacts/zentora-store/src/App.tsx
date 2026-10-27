import { useEffect, useMemo, useState, createContext, useContext, type FormEvent, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Link, Route, Switch, Router as WouterRouter, useLocation, useRoute } from 'wouter';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Bike, Check, ChevronDown, ChevronLeft,
  ChevronRight, CircleHelp, Clock3, CreditCard, Heart, Home, MapPin, Menu, Minus, PackageCheck,
  Phone, Plus, Search, ShieldCheck, ShoppingBag, ShoppingCart, SlidersHorizontal, Sparkles,
  Star, Tag, Truck, UserRound, X, Wrench, Tablet, Sprout, Sofa, Coffee, CarFront, MessageCircle,
  LockKeyhole, ClipboardList, RotateCcw, Store, CheckCircle2,
} from 'lucide-react';
import { categories, products, type Product } from './data/products';

const queryClient = new QueryClient();
const CART_KEY = 'zentora-cart-v1';
const WISH_KEY = 'zentora-wishlist-v1';
const ORDERS_KEY = 'zentora-orders-v1';
type CartRow = { productId: string; quantity: number };
type Order = { id: string; customer: string; phone: string; total: number; date: string; status: string; items: CartRow[] };
type ShopContextType = {
  cart: CartRow[]; wishlist: string[];
  add: (id: string, quantity?: number) => void; remove: (id: string) => void;
  qty: (id: string, quantity: number) => void; clear: () => void;
  toggleWish: (id: string) => void; count: number; subtotal: number; delivery: number; total: number;
  orders: Order[]; addOrder: (order: Order) => void;
};
const ShopContext = createContext<ShopContextType | null>(null);
const readStorage = <T,>(key: string, fallback: T): T => {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
};
function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartRow[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => { setCart(readStorage(CART_KEY, [])); setWishlist(readStorage(WISH_KEY, [])); setOrders(readStorage(ORDERS_KEY, [])); }, []);
  useEffect(() => { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem(WISH_KEY, JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => { localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); }, [orders]);
  const add = (id: string, quantity = 1) => setCart(old => {
    const found = old.find(row => row.productId === id);
    return found ? old.map(row => row.productId === id ? { ...row, quantity: row.quantity + quantity } : row) : [...old, { productId: id, quantity }];
  });
  const remove = (id: string) => setCart(old => old.filter(row => row.productId !== id));
  const qty = (id: string, quantity: number) => {
    if (quantity <= 0) { remove(id); return; }
    setCart(old => old.map(row => row.productId === id ? { ...row, quantity } : row));
  };
  const toggleWish = (id: string) => setWishlist(old => old.includes(id) ? old.filter(item => item !== id) : [...old, id]);
  const count = cart.reduce((sum, row) => sum + row.quantity, 0);
  const subtotal = cart.reduce((sum, row) => sum + (products.find(p => p.id === row.productId)?.price || 0) * row.quantity, 0);
  const delivery = subtotal === 0 || subtotal >= 25000 ? 0 : 350;
  const value = { cart, wishlist, add, remove, qty, clear: () => setCart([]), toggleWish, count, subtotal, delivery, total: subtotal + delivery, orders, addOrder: (order: Order) => setOrders(old => [order, ...old]) };
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
function useShop() { const value = useContext(ShopContext); if (!value) throw new Error('ShopProvider missing'); return value; }
const money = (amount: number) => `KES ${amount.toLocaleString('en-KE')}`;
const waLink = (message: string) => `https://wa.me/254795974591?text=${encodeURIComponent(message)}`;
const productWa = (product: Product, quantity = 1) => waLink(`Hello Zentora, I want to order ${product.name}${quantity > 1 ? ` (quantity ${quantity})` : ''}.`);
const visualIcon: Record<Product['visual'], typeof Bike> = {
  bike: Bike, appliance: Coffee, agriculture: Sprout, tablet: Tablet, tools: Wrench,
  furniture: Sofa, home: Home, auto: CarFront, care: Sparkles,
};
function ProductArtwork({ product, className = '' }: { product: Product; className?: string }) {
  const Icon = visualIcon[product.visual];
  return <div className={`artwork ${className}`} aria-label={`${product.category} illustration`}><span className="artwork-halo" /><Icon size={94} strokeWidth={1.15} /><span className="artwork-caption">{product.brand}</span></div>;
}
function TopBar() {
  return <div className="topbar"><div className="container topbar-inner"><span className="topbar-location"><MapPin size={12} /> Accra Towers, 5th Floor, Shop B12 · Nairobi CBD</span><span><Clock3 size={12} /> Walk-ins welcome · 8:30 AM – 6:30 PM</span><span className="topbar-links"><a href="tel:+254795974591">+254 795 974 591</a><span> · </span><Link href="/help">Help Center</Link><span> · </span><Link href="/contact">Contact</Link></span></div></div>;
}
function Header() {
  const [location, setLocation] = useLocation();
  const [query, setQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileCats, setMobileCats] = useState(false);
  const { count, subtotal } = useShop();
  const popular = ['Water Distillers', 'Fat Bikes 26', 'Modio 5G Tablets', 'Incubators 192 Eggs'];
  const search = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (searchCategory) params.set('category', searchCategory);
    setLocation(`/search${params.toString() ? `?${params}` : ''}`);
  };
  return <>
    <TopBar />
    <header className="main-header">
      <div className="container header-main">
        <button className="mobile-menu-button" aria-label="Open categories" data-testid="button-mobile-menu" onClick={() => setMobileCats(v => !v)}><Menu size={18} /></button>
        <Link className="brand" href="/" data-testid="link-home-logo"><span className="brand-mark"><ShoppingBag size={22} /></span><span><span className="brand-name">Zentora<span style={{ color: '#23b770' }}>.</span></span><span className="brand-sub">Everyday essentials · KE</span></span></Link>
        <div className="search-wrap">
          <form className="search-form" onSubmit={search} data-testid="form-header-search">
            <div className="search-input-wrap"><Search className="search-icon" /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search water distillers, bikes, tablets..." aria-label="Search products" data-testid="input-search" /></div>
            <select aria-label="Search category" value={searchCategory} onChange={e => setSearchCategory(e.target.value)} className="search-category-select">
              <option value="">All finds</option>{categories.map(c => <option value={c.slug} key={c.slug}>{c.short}</option>)}
            </select>
            <button type="submit" data-testid="button-search">Search</button>
          </form>
          <div className="trending"><span>Trending:</span>{popular.map(term => <Link key={term} href={`/search?q=${encodeURIComponent(term)}`} data-testid={`link-search-${term.toLowerCase().replaceAll(' ','-')}`}>{term}</Link>)}</div>
        </div>
        <div className="header-actions">
          <a className="header-action" href={waLink('Hello Zentora, I have a question about your products.')} target="_blank" rel="noreferrer" data-testid="link-whatsapp-sales"><span className="action-icon" style={{ color:'#138b55', background:'#e7f8ef' }}><MessageCircle size={17} /></span><span className="action-caption">Chat with sales</span></a>
          <Link href="/account" className="header-action" data-testid="link-account"><span className="action-icon"><UserRound size={17} /></span><span className="action-caption">My account</span></Link>
          <Link href="/cart" className="header-action cart-action" data-testid="link-cart"><span className="action-icon"><ShoppingCart size={19} /><span className="count-dot" data-testid="text-cart-count">{count}</span></span><span className="cart-total-label"><small style={{ display:'block', fontSize:8, color:'#bdcad4' }}>CART TOTAL</small>{money(subtotal)}</span></Link>
        </div>
      </div>
      <nav className="category-nav" aria-label="Category navigation"><div className="container nav-inner">
        <button className="nav-button all-categories" onClick={() => setMenuOpen(v => !v)} aria-expanded={menuOpen} data-testid="button-all-categories"><Menu size={14} /> All categories <ChevronDown size={12} /></button>
        <Link href="/">Home</Link><Link href="/products">Shop all</Link>
        <Link href="/category/agriculture">Agriculture</Link><Link href="/category/air-compressors">Tools</Link><Link href="/category/android-tablets">Android tablets</Link><Link href="/category/automotive">Automotive</Link><Link href="/category/bicycles-sports">Bicycles</Link><Link href="/category/study-office">Office & furniture</Link>
        <Link className="deals-nav" href="/deals"><Tag size={12} /> Deals & offers</Link>
      </div>
      {menuOpen && <div className="category-menu">{categories.map(category => <Link key={category.slug} href={`/category/${category.slug}`} onClick={() => setMenuOpen(false)}>{category.name}<ArrowUpRight size={13} /></Link>)}</div>}
      </nav>
      {mobileCats && <div className="mobile-category-row">{categories.slice(0,6).map(c => <Link key={c.slug} href={`/category/${c.slug}`} onClick={() => setMobileCats(false)}>{c.short}</Link>)}<Link href="/products">All products</Link></div>}
    </header>
  </>;
}
function Footer() {
  return <footer className="footer"><div className="container">
    <div className="footer-grid">
      <div className="footer-brand"><Link className="brand" href="/"><span className="brand-mark"><ShoppingBag size={21} /></span><span><span className="brand-name" style={{ color:'white' }}>Zentora.</span><span className="brand-sub" style={{ color:'#aebdc9' }}>Everyday essentials · KE</span></span></Link><p>Practical finds for real life. Shop appliances, agriculture equipment, bikes, tablets and home goods with a friendly Nairobi team behind every order.</p><a href="tel:+254795974591">+254 795 974 591</a><p>Accra Towers, 5th Floor, Shop B12<br />Nairobi CBD, Kenya</p></div>
      <div><h4>SHOP</h4><Link href="/products">All products</Link><Link href="/deals">Deals & offers</Link><Link href="/new-arrivals">New arrivals</Link><Link href="/best-sellers">Best sellers</Link><Link href="/category/agriculture">Agricultural finds</Link><Link href="/category/android-tablets">Tablets & electronics</Link></div>
      <div><h4>YOUR ACCOUNT</h4><Link href="/account">My account</Link><Link href="/track-order">Track orders</Link><Link href="/cart">Shopping cart</Link><Link href="/checkout">Direct checkout</Link><Link href="/account/wishlist">Saved wishlist</Link></div>
      <div><h4>HERE TO HELP</h4><Link href="/help">Help center</Link><Link href="/contact">Contact us</Link><Link href="/about">About Zentora</Link><Link href="/returns">Returns & refunds</Link><Link href="/terms">Terms & conditions</Link><Link href="/privacy">Privacy policy</Link></div>
    </div><div className="footer-bottom">© 2025 Zentora Kenya · Locally rooted in Nairobi, delivering across Kenya.</div>
  </div></footer>;
}
function FloatingContact() {
  return <div className="floating-contact"><a className="float-btn float-wa" href={waLink('Hello Zentora, I would like some help.')} target="_blank" rel="noreferrer" aria-label="WhatsApp Zentora" data-testid="link-floating-whatsapp"><MessageCircle size={21} /></a><a className="float-btn float-phone" href="tel:+254795974591" aria-label="Call Zentora" data-testid="link-floating-phone"><Phone size={19} /></a></div>;
}
function ProductCard({ product }: { product: Product }) {
  const shop = useShop();
  const wished = shop.wishlist.includes(product.id);
  return <article className="product-card" data-testid={`card-product-${product.id}`}>
    <div className="product-card-top"><Link className="category-label" href={`/category/${product.categorySlug}`}>{product.category}</Link><button aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'} className={`icon-button ${wished ? 'active' : ''}`} onClick={() => shop.toggleWish(product.id)} data-testid={`button-wishlist-${product.id}`}><Heart size={17} fill={wished ? 'currentColor' : 'none'} /></button></div>
    <Link className="product-image" href={`/products/${product.slug}`} aria-label={`View ${product.name}`} data-testid={`link-product-image-${product.id}`}><ProductArtwork product={product} />{product.badge && <span className="badge">{product.badge}</span>}</Link>
    <div className="product-details"><Link href={`/products/${product.slug}`} data-testid={`link-product-${product.id}`}><div className="product-meta">{product.brand}</div><h3>{product.name}</h3></Link><div className="price-line"><span className="price">{money(product.price)}</span>{product.compareAtPrice && <span className="old-price">{money(product.compareAtPrice)}</span>}</div><div className="stock">{product.stockQuantity > 0 ? 'In stock · Nairobi CBD' : 'Available to order'}</div></div>
    <div className="card-actions"><button className="btn btn-green" onClick={() => shop.add(product.id)} data-testid={`button-add-cart-${product.id}`}><ShoppingCart size={13} /> Add to cart</button><a className="btn btn-soft" href={productWa(product)} target="_blank" rel="noreferrer" data-testid={`link-whatsapp-product-${product.id}`}><MessageCircle size={13} /> WhatsApp</a></div>
  </article>;
}
function ProductGrid({ items, emptyTitle = 'Nothing here just yet', emptyText = 'Try another category or explore all of our practical finds.' }: { items: Product[]; emptyTitle?: string; emptyText?: string }) {
  if (!items.length) return <div className="empty-state"><PackageCheck size={34} color="#7893a7" /><h2>{emptyTitle}</h2><p>{emptyText}</p><Link className="btn btn-blue" href="/products">Browse all products</Link></div>;
  return <div className="product-grid">{items.map(product => <ProductCard key={product.id} product={product} />)}</div>;
}
function Hero() {
  const [slide, setSlide] = useState(0);
  const slides = [
    { tag:'Direct Nairobi importers & distributors', title:'More finds. More possibilities.', text:'From practical home upgrades to poultry equipment and bikes. Pick up in Nairobi CBD or get reliable delivery across Kenya.', product:products[0], cta:'Explore our picks' },
    { tag:'Made for your next big idea', title:'Good tools make light work.', text:'Get the equipment you need for home projects, your workshop or a growing farm — with real help before you order.', product:products[2], cta:'Shop agriculture' },
    { tag:'Everyday tech, made accessible', title:'Your next upgrade is closer.', text:'Discover tablets, appliances and useful home essentials, backed by a local team and clear delivery options.', product:products[3], cta:'Browse new arrivals' },
  ];
  const current = slides[slide];
  const advance = (direction: number) => setSlide(index => (index + direction + slides.length) % slides.length);
  return <section className="hero-layout" data-testid="section-hero">
    <div className="hero-panel"><div className="hero-copy"><span className="eyebrow"><span style={{ width:7,height:7,borderRadius:'50%',background:'#78dda4' }} /> {current.tag}</span><h1>{current.title}</h1><p>{current.text}</p><div className="hero-buttons"><Link className="btn btn-primary" href={slide === 1 ? '/category/agriculture' : slide === 2 ? '/new-arrivals' : '/products'} data-testid="link-hero-explore">{current.cta}<ArrowRight size={15} /></Link><a className="btn btn-light" href={waLink('Hello Zentora, I am interested in your current stock.')} target="_blank" rel="noreferrer" data-testid="link-hero-whatsapp"><MessageCircle size={15} /> Order via WhatsApp</a></div></div>
      <Link className="hero-visual" href={`/products/${current.product.slug}`} aria-label={`Shop ${current.product.name}`}><ProductArtwork product={current.product} /></Link>
      <div className="hero-stats"><div className="hero-stat"><strong>100%</strong><span>Verified genuine</span></div><div className="hero-stat"><strong>47</strong><span>Counties delivered</span></div><div className="hero-stat"><strong>CBD</strong><span>Walk-in showroom</span></div></div>
      <div className="hero-controls"><button className="circle-control" onClick={() => advance(-1)} aria-label="Previous promotion" data-testid="button-hero-previous"><ChevronLeft size={16} /></button><button className="circle-control" onClick={() => advance(1)} aria-label="Next promotion" data-testid="button-hero-next"><ChevronRight size={16} /></button></div>
    </div>
    <div className="hero-aside">
      <Link className="promo-card promo-sand" href="/new-arrivals" data-testid="link-promo-new"><div><span className="promo-tag">Just arrived</span><h3>Find your next favourite.</h3><p>Fresh finds, newly stocked.</p></div><ProductArtwork product={products[3]} /></Link>
      <Link className="promo-card promo-rose" href="/best-sellers" data-testid="link-promo-best"><div><span className="promo-tag">Customer favourites</span><h3>Good picks. Proven useful.</h3><p>Shop the best sellers.</p></div><ProductArtwork product={products[0]} /></Link>
    </div>
  </section>;
}
const pillars = [
  { icon:Truck, title:'Delivery across Kenya', text:'Trusted courier options to all 47 counties.' },
  { icon:RotateCcw, title:'7-day support promise', text:'Clear returns guidance from our local team.' },
  { icon:MessageCircle, title:'Real help on WhatsApp', text:'Ask questions and request a product video.' },
  { icon:Store, title:'Visit us in Nairobi CBD', text:'Accra Towers, 5th Floor, Shop B12.' },
];
function TrustPillars() { return <div className="trust-row">{pillars.map(({icon:Icon,title,text}) => <div className="trust-item" key={title}><div className="trust-icon"><Icon size={17} /></div><div><strong>{title}</strong><span>{text}</span></div></div>)}</div>; }
function CategoryShowcase() {
  const CategoryIcon: Record<string, typeof Bike> = { agriculture:Sprout,tools:Wrench,tablet:Tablet,auto:CarFront,bike:Bike,furniture:Sofa,appliance:Coffee,home:Home,care:Sparkles };
  return <section><div className="section-heading"><div><h2>Explore by popular categories</h2><p>Hand-picked collections, ready for pickup or dispatch.</p></div><Link className="text-link" href="/products">View all categories <ArrowRight size={13} /></Link></div><div className="category-grid">{categories.slice(0,8).map(category => { const Icon = CategoryIcon[category.visual] || ShoppingBag; const count = products.filter(p => p.categorySlug === category.slug).length; return <Link className="category-card" key={category.slug} href={`/category/${category.slug}`} data-testid={`link-category-${category.slug}`}><span className="category-art"><Icon size={24} strokeWidth={1.5} /></span><strong>{category.short}</strong><small>{count} useful finds</small></Link>; })}</div></section>;
}
function TrustBanner() { return <section className="trust-banner"><div><span className="eyebrow">Visit Zentora in Nairobi CBD</span><h2>Want to see it before you buy?</h2><p>Our team can walk you through products, help you compare options and arrange a convenient pickup or delivery.</p><Link className="btn btn-primary" href="/contact">Plan a visit <ArrowRight size={14} /></Link></div><div className="store-card"><MapPin size={22} /><strong>Accra Towers · Shop B12</strong><span>5th Floor, Nairobi CBD</span><span>Open daily · 8:30 AM–6:30 PM</span><Link className="text-link" href="/contact">Get directions <ArrowUpRight size={13} /></Link></div></section>; }
function HomePage() {
  const featured = products.filter(p => p.isFeatured).slice(0,4);
  return <main className="container page-main home-main"><Hero /><TrustPillars /><CategoryShowcase /><section className="featured-strip"><div className="section-heading" style={{ marginTop:0 }}><div><h2>Worth a closer look</h2><p>A few locally stocked favourites to get you started.</p></div><Link className="text-link" href="/products">Explore all products <ArrowRight size={13} /></Link></div><ProductGrid items={featured} /></section><TrustBanner /><section className="delivery-note"><ShieldCheck size={19} /><span><strong>Shop with confidence.</strong> Nairobi CBD pickup, nationwide delivery and clear payment options including M-Pesa and pay on delivery.</span><Link className="text-link" href="/help">How it works <ArrowRight size={13} /></Link></section></main>;
}
function useQueryParams() {
  const [location] = useLocation();
  return useMemo(() => new URLSearchParams(location.split('?')[1] || ''), [location]);
}
function ProductFilters({ category, params, onChange, onReset }: { category?: string; params: URLSearchParams; onChange: (key:string,value:string)=>void; onReset:()=>void }) {
  const [minDraft,setMinDraft] = useState(params.get('min') || '');
  const [maxDraft,setMaxDraft] = useState(params.get('max') || '');
  useEffect(() => { setMinDraft(params.get('min') || ''); setMaxDraft(params.get('max') || ''); }, [params.toString()]);
  const chosenBrands = params.getAll('brand');
  const chosenCategory = params.get('category') || category || '';
  const toggleBrand = (brand: string, checked: boolean) => {
    const updated = new URLSearchParams(params);
    updated.delete('brand');
    const next = checked ? [...chosenBrands, brand] : chosenBrands.filter(b => b !== brand);
    next.forEach(item => updated.append('brand', item));
    updated.delete('page');
    onChange('__query', updated.toString());
  };
  return <aside className="filters" data-testid="panel-filters"><div className="filter-heading"><span>Refine your finds</span><button onClick={onReset} data-testid="button-reset-filters">Reset</button></div>
    <div className="filter-group"><h4>Category</h4><label className="filter-option"><input type="radio" name="catalog-category" checked={!chosenCategory} onChange={() => onChange('category','')} />All categories</label>{categories.slice(0,6).map(c=><label className="filter-option" key={c.slug}><input type="radio" name="catalog-category" checked={chosenCategory===c.slug} onChange={() => onChange('category',c.slug)} />{c.short}</label>)}</div>
    <div className="filter-group"><h4>Brand</h4>{['Zoom Bikes','Modio','Nunix Appliances','Bosch / Beijing','Zentora Home','Beijing'].map(brand=><label className="filter-option" key={brand}><input type="checkbox" checked={chosenBrands.includes(brand)} onChange={e=>toggleBrand(brand,e.target.checked)} />{brand}</label>)}</div>
    <div className="filter-group"><h4>Price range (KES)</h4><div className="price-inputs"><input aria-label="Minimum price" type="number" placeholder="Min" min="0" value={minDraft} onChange={e=>setMinDraft(e.target.value)} data-testid="input-price-min" /><input aria-label="Maximum price" type="number" placeholder="Max" min="0" value={maxDraft} onChange={e=>setMaxDraft(e.target.value)} data-testid="input-price-max" /></div><button className="btn btn-blue filter-apply" onClick={()=>onChange('range',`${minDraft}|${maxDraft}`)} data-testid="button-apply-price">Apply price</button></div>
  </aside>;
}
function CatalogPage({ title = 'Shop all finds', description = 'Useful everyday products, stocked locally and ready to go.', initialCategory, productsSubset }: { title?:string;description?:string;initialCategory?:string;productsSubset?:Product[] }) {
  const [location,setLocation] = useLocation();
  const params = useQueryParams();
  const [filterOpen,setFilterOpen] = useState(false);
  const category = initialCategory || params.get('category') || '';
  const update = (key:string,value:string) => {
    if (key === '__query') { setLocation(`${location.split('?')[0]}${value ? `?${value}` : ''}`); return; }
    if (key === 'range') {
      const [min,max] = value.split('|');
      const updated = new URLSearchParams(params);
      if(min) updated.set('min',min); else updated.delete('min');
      if(max) updated.set('max',max); else updated.delete('max');
      updated.delete('page');
      setLocation(`${location.split('?')[0]}${updated.toString()?`?${updated}`:''}`);
      return;
    }
    const updated = new URLSearchParams(params);
    if (key === 'category') updated.delete('category');
    if (value) updated.set(key,value); else updated.delete(key);
    updated.delete('page');
    setLocation(`${location.split('?')[0]}${updated.toString()?`?${updated}`:''}`);
  };
  const reset = () => setLocation(location.split('?')[0]);
  const filtered = useMemo(() => {
    let result = [...(productsSubset || products)];
    if (category) result = result.filter(p => p.categorySlug === category);
    for (const brand of params.getAll('brand')) result = result.filter(p => p.brand === brand);
    if (params.get('min')) result = result.filter(p => p.price >= Number(params.get('min')));
    if (params.get('max')) result = result.filter(p => p.price <= Number(params.get('max')));
    const sort = params.get('sort');
    if (sort === 'price-asc') result.sort((a,b)=>a.price-b.price);
    else if (sort === 'price-desc') result.sort((a,b)=>b.price-a.price);
    else if (sort === 'best-selling') result.sort((a,b)=>Number(!!b.isBestSeller)-Number(!!a.isBestSeller));
    else if (sort === 'newest') result.sort((a,b)=>Number(!!b.isNew)-Number(!!a.isNew));
    return result;
  }, [productsSubset,category,params.toString()]);
  const perPage = 8;
  const pageCount = Math.max(1,Math.ceil(filtered.length/perPage));
  const page = Math.min(Math.max(Number(params.get('page') || 1),1),pageCount);
  const visible = filtered.slice((page-1)*perPage,page*perPage);
  const setPage = (newPage:number) => { const p = new URLSearchParams(params); if(newPage <= 1) p.delete('page'); else p.set('page',String(newPage)); setLocation(`${location.split('?')[0]}${p.toString()?`?${p}`:''}`); };
  const categoryName = categories.find(c=>c.slug===category)?.name;
  return <>
    <div className="catalog-head"><div className="container catalog-title"><div><h1>{categoryName || title}</h1><p>{description}</p></div><span className="category-label">Nairobi stock · Nationwide delivery</span></div></div>
    <main className="container catalog-layout">
      <div className="desktop-filters"><ProductFilters category={initialCategory} params={params} onChange={update} onReset={reset} /></div>
      <section><div className="catalog-controls"><span className="result-count" data-testid="text-result-count">{filtered.length ? `Showing ${(page-1)*perPage+1}–${Math.min(page*perPage,filtered.length)} of ${filtered.length} finds` : '0 finds'}</span><div style={{display:'flex',gap:8,alignItems:'center'}}><button className="btn btn-soft mobile-filter" onClick={()=>setFilterOpen(true)} data-testid="button-mobile-filters"><SlidersHorizontal size={14} /> Filters</button><label className="result-count">Sort:</label><select className="sort-select" aria-label="Sort products" value={params.get('sort') || 'newest'} onChange={e=>update('sort',e.target.value)} data-testid="select-sort"><option value="newest">Newest arrivals</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="best-selling">Best selling</option></select></div></div>
        <ProductGrid items={visible} /><div className="pagination"><button onClick={()=>setPage(page-1)} disabled={page<=1} data-testid="button-page-previous"><ChevronLeft size={14} /> Prev</button>{Array.from({length:pageCount},(_,i)=>i+1).map(num=><button key={num} className={page===num?'current':''} onClick={()=>setPage(num)} data-testid={`button-page-${num}`}>{num}</button>)}<button onClick={()=>setPage(page+1)} disabled={page>=pageCount} data-testid="button-page-next">Next <ChevronRight size={14} /></button></div>
        <div className="delivery-note"><Truck size={18} /> <span>Choose Nairobi CBD pickup or countrywide courier delivery at checkout. Delivery cost is shown before you place your demo order.</span></div>
      </section>
    </main>
    {filterOpen && <><div className="overlay" onClick={()=>setFilterOpen(false)} /><div className="drawer"><div className="drawer-head"><strong>Filter products</strong><button onClick={()=>setFilterOpen(false)} aria-label="Close filters"><X size={17}/></button></div><ProductFilters category={initialCategory} params={params} onChange={update} onReset={reset} /><button className="btn btn-blue" style={{width:'100%',marginTop:13}} onClick={()=>setFilterOpen(false)}>Show {filtered.length} finds</button></div></>}
  </>;
}
function SearchPage() {
  const params = useQueryParams();
  const term = params.get('q') || '';
  const category = params.get('category') || '';
  const matching = products.filter(product => {
    const text = `${product.name} ${product.brand} ${product.category} ${product.keywords.join(' ')}`.toLowerCase();
    return (!term || text.includes(term.toLowerCase())) && (!category || product.categorySlug === category);
  });
  return <main className="container page-main"><div className="section-heading"><div><h2>Search results</h2><p>{term ? <>Showing matches for <strong>“{term}”</strong></> : 'Explore our locally stocked products.'}</p></div><span className="category-label">{matching.length} results</span></div><ProductGrid items={matching} emptyTitle="No matches found" emptyText="Try a different term, or browse the full Zentora collection." /></main>;
}
function ProductDetail() {
  const [,params] = useRoute('/products/:slug');
  const [quantity,setQuantity] = useState(1);
  const product = products.find(p=>p.slug===params?.slug);
  const shop = useShop();
  if (!product) return <NotFound />;
  const related = products.filter(p=>p.categorySlug===product.categorySlug && p.id!==product.id).slice(0,4);
  const wished = shop.wishlist.includes(product.id);
  return <main className="container page-main">
    <div className="result-count" style={{marginBottom:15}}><Link href="/">Home</Link> / <Link href={`/category/${product.categorySlug}`}>{product.category}</Link> / {product.name}</div>
    <section className="product-detail"><div className="detail-image"><ProductArtwork product={product} /></div><div className="detail-copy"><span className="category-label">{product.category}</span><div className="product-meta" style={{marginTop:12}}>{product.brand} · <Star size={12} fill="#eeb149" color="#eeb149" style={{display:'inline',verticalAlign:'middle'}} /> 4.8 customer rating</div><h1>{product.name}</h1><p>{product.shortDescription}</p><div className="detail-price">{money(product.price)}{product.compareAtPrice && <del>{money(product.compareAtPrice)}</del>}</div><div className="stock">{product.stockQuantity} available in Nairobi</div><div className="qty-control"><button aria-label="Decrease quantity" onClick={()=>setQuantity(Math.max(1,quantity-1))}><Minus size={14}/></button><span data-testid="text-product-quantity">{quantity}</span><button aria-label="Increase quantity" onClick={()=>setQuantity(quantity+1)}><Plus size={14}/></button></div><button className="btn btn-blue" onClick={()=>shop.add(product.id,quantity)} data-testid="button-detail-add-cart"><ShoppingCart size={15}/> Add to cart</button><button className="icon-button" style={{display:'inline-flex',marginLeft:12,gap:6}} onClick={()=>shop.toggleWish(product.id)} data-testid="button-detail-wishlist"><Heart size={17} fill={wished?'currentColor':'none'} />{wished?'Saved':'Save'}</button><a className="btn btn-green" style={{display:'flex',width:'max-content',marginTop:10}} href={productWa(product,quantity)} target="_blank" rel="noreferrer" data-testid="link-detail-whatsapp"><MessageCircle size={15}/> Order on WhatsApp</a><div className="detail-tabs"><h3>Why you’ll like it</h3><ul>{product.features.map(feature=><li key={feature}>{feature}</li>)}</ul><h3>Delivery & pickup</h3><p>Pickup from Accra Towers, Nairobi CBD, or choose a courier delivery option at checkout. Our team can confirm availability and delivery timing on WhatsApp.</p></div></div></section>
    <section className="detail-tabs"><h3>Specifications</h3><div className="spec-grid">{Object.entries(product.specifications).map(([k,v])=><div key={k}><strong>{k}</strong><span>{v}</span></div>)}</div></section>
    <div className="section-heading"><div><h2>You may also like</h2><p>More finds from {product.category}.</p></div></div><ProductGrid items={related} />
  </main>;
}
function CartPage() {
  const shop = useShop();
  const rows = shop.cart.map(row=>({row,product:products.find(p=>p.id===row.productId)})).filter((item):item is {row:CartRow;product:Product}=>!!item.product);
  if (!rows.length) return <main className="container page-main"><div className="empty-state"><ShoppingCart size={38} color="#7893a7"/><h2>Your cart is ready for a good find.</h2><p>Add something useful and it will be waiting here.</p><Link className="btn btn-blue" href="/products">Explore products <ArrowRight size={14}/></Link></div></main>;
  return <main className="container page-main"><div className="section-heading"><div><h1 style={{fontSize:28,margin:0}}>Your shopping cart</h1><p>{shop.count} item{shop.count===1?'':'s'} in your bag</p></div><Link className="text-link" href="/products"><ArrowLeft size={13}/> Continue shopping</Link></div><div className="cart-layout"><section>{rows.map(({row,product})=><article className="cart-line" key={row.productId} data-testid={`row-cart-${product.id}`}><Link href={`/products/${product.slug}`}><ProductArtwork product={product}/></Link><div><Link href={`/products/${product.slug}`} style={{textDecoration:'none',color:'inherit'}}><h3>{product.name}</h3></Link><p>{product.brand} · {money(product.price)} each</p><div className="qty-control"><button onClick={()=>shop.qty(product.id,row.quantity-1)} aria-label="Decrease item quantity"><Minus size={13}/></button><span>{row.quantity}</span><button onClick={()=>shop.qty(product.id,row.quantity+1)} aria-label="Increase item quantity"><Plus size={13}/></button></div></div><div><strong>{money(product.price*row.quantity)}</strong><button className="icon-button" style={{display:'flex',gap:4,color:'#b6525c',fontSize:10}} onClick={()=>shop.remove(product.id)} data-testid={`button-remove-${product.id}`}><X size={13}/> Remove</button></div></article>)}</section><CartSummary /></div></main>;
}
function CartSummary({ checkoutLink = true }: {checkoutLink?:boolean}) {
  const shop = useShop();
  return <aside className="cart-summary"><h2>Order summary</h2><div className="summary-row"><span>Subtotal</span><strong>{money(shop.subtotal)}</strong></div><div className="summary-row"><span>Delivery estimate</span><strong>{shop.delivery?money(shop.delivery):'Complimentary'}</strong></div><div className="summary-row"><span>Pickup</span><strong>Free</strong></div><div className="summary-row total"><span>Total</span><strong>{money(shop.total)}</strong></div><p style={{fontSize:9,color:'#8795a1',lineHeight:1.6}}>Final delivery details are confirmed before order placement. This demo does not process payments.</p>{checkoutLink&&<Link className="btn btn-blue" href="/checkout" data-testid="link-proceed-checkout">Continue to checkout <ArrowRight size={14}/></Link>}</aside>;
}
function CheckoutPage() {
  const shop = useShop();
  const [confirmed,setConfirmed] = useState<Order|null>(null);
  const submit = (e:FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const newOrder: Order = { id:`ZT-${Math.floor(23000 + Math.random()*70000)}`, customer:String(form.get('name')), phone:String(form.get('phone')), total:shop.total, date:new Date().toLocaleDateString('en-KE'), status:'Order placed', items:[...shop.cart] };
    shop.addOrder(newOrder); setConfirmed(newOrder); shop.clear();
  };
  if (confirmed) return <main className="container page-main"><div className="info-page"><div className="confirm-box"><CheckCircle2 size={25}/><h1 style={{fontSize:25,marginTop:12}}>Your demo order is noted.</h1><p>Order reference <strong>{confirmed.id}</strong>. No payment has been taken. Zentora would contact you on {confirmed.phone} to confirm availability and delivery.</p><Link className="btn btn-blue" href={`/account/orders/${confirmed.id}`}>View order details <ArrowRight size={14}/></Link></div></div></main>;
  if (!shop.cart.length) return <main className="container page-main"><div className="empty-state"><ShoppingBag size={35}/><h2>Your cart is empty</h2><p>Add items before starting checkout.</p><Link className="btn btn-blue" href="/products">Browse products</Link></div></main>;
  return <main className="container page-main"><div className="section-heading"><div><h1 style={{fontSize:28,margin:0}}>Checkout</h1><p>Share your details and choose how you’d like to receive your order.</p></div></div><form className="checkout-layout" onSubmit={submit}><section className="form-card"><h2 style={{fontSize:16,marginTop:0}}>Contact details</h2><div className="form-grid"><Field label="Full name" name="name" required placeholder="Your name"/><Field label="Phone number" name="phone" required pattern="^[+]?[0-9\\s-]{9,15}$" placeholder="+254 7xx xxx xxx"/><Field label="Email address" name="email" type="email" required placeholder="you@example.com"/><div className="field full"><label>How should we get it to you?</label><div className="radio-row"><label className="radio-card"><input type="radio" name="delivery" value="nairobi" defaultChecked/> Nairobi delivery</label><label className="radio-card"><input type="radio" name="delivery" value="countrywide"/> Countrywide courier</label><label className="radio-card"><input type="radio" name="delivery" value="pickup"/> CBD pickup</label></div></div><Field label="County" name="county" required placeholder="e.g. Nairobi"/><Field label="Town / area" name="town" required placeholder="e.g. Westlands"/><Field label="Delivery address or pickup notes" name="address" required placeholder="Street, building or pickup preference" full/><div className="field full"><label>Payment preference (demo only)</label><div className="radio-row"><label className="radio-card"><input type="radio" name="payment" value="cod" defaultChecked/> Pay on delivery</label><label className="radio-card"><input type="radio" name="payment" value="mpesa"/> M-Pesa on confirmation</label></div><small style={{color:'#7a8996'}}>No payment is collected by this demo checkout.</small></div></div><button className="btn btn-blue" style={{marginTop:18}} type="submit" data-testid="button-place-demo-order">Place demo order <ArrowRight size={14}/></button></section><CartSummary checkoutLink={false}/></form></main>;
}
function Field({label,name,required,placeholder,type='text',full,pattern}:{label:string;name:string;required?:boolean;placeholder?:string;type?:string;full?:boolean;pattern?:string}) { return <div className={`field ${full?'full':''}`}><label htmlFor={name}>{label}{required?' *':''}</label><input id={name} name={name} type={type} required={required} pattern={pattern} placeholder={placeholder} data-testid={`input-${name}`} /></div>; }

function CategoryPage() {
  const [,params] = useRoute('/category/:slug');
  const category = categories.find(c=>c.slug===params?.slug);
  if (!category) return <NotFound />;
  return <CatalogPage title={category.name} description={`Browse ${category.name.toLowerCase()} selected for everyday use.`} initialCategory={category.slug} />;
}
function CuratedPage({type}:{type:'deals'|'new'|'best'}) {
  const configs = {
    deals:{title:'Deals & clearance',desc:'Useful finds at a little friendlier price.',select:(p:Product)=>!!p.isDeal},
    new:{title:'Just arrived',desc:'Freshly stocked products from the Zentora team.',select:(p:Product)=>!!p.isNew},
    best:{title:'Customer favourites',desc:'Reliable picks that shoppers come back for.',select:(p:Product)=>!!p.isBestSeller},
  };
  const config = configs[type];
  return <CatalogPage title={config.title} description={config.desc} productsSubset={products.filter(config.select)} />;
}
function WishlistPage() {
  const shop = useShop();
  const saved = products.filter(product=>shop.wishlist.includes(product.id));
  return <main className="container page-main"><div className="section-heading"><div><h1 style={{fontSize:27,margin:0}}>Your wishlist</h1><p>Keep the practical finds you’re considering close by.</p></div><span className="category-label">{saved.length} saved</span></div><ProductGrid items={saved} emptyTitle="Your wishlist is waiting" emptyText="Tap the heart on a product to save it here for later." /></main>;
}
function AccountNav() {
  return <nav className="account-nav" aria-label="Account navigation"><Link href="/account"><UserRound size={14}/> Overview</Link><Link href="/account/orders"><ClipboardList size={14}/> Orders</Link><Link href="/account/wishlist"><Heart size={14}/> Wishlist</Link><Link href="/account/login"><LockKeyhole size={14}/> Sign in</Link></nav>;
}
function AccountPage() {
  const shop = useShop();
  return <main className="container page-main"><div className="section-heading"><div><h1 style={{fontSize:27,margin:0}}>Your Zentora account</h1><p>Demo account tools to keep your shopping organised.</p></div></div><div className="account-layout"><AccountNav/><section className="form-card"><h2 style={{marginTop:0,fontSize:17}}>Welcome to your account</h2><p style={{fontSize:11,color:'#71808d',lineHeight:1.8}}>Your cart, wishlist and demo order history are saved in this browser. No account sign-in is connected to a backend.</p><div className="account-tiles"><Link href="/account/orders"><ClipboardList/><strong>Orders</strong><span>{shop.orders.length} demo orders</span></Link><Link href="/account/wishlist"><Heart/><strong>Wishlist</strong><span>{shop.wishlist.length} saved finds</span></Link><Link href="/cart"><ShoppingCart/><strong>Cart</strong><span>{shop.count} items</span></Link></div><div className="hero-buttons"><Link className="btn btn-blue" href="/account/login">Sign in demo <ArrowRight size={14}/></Link><Link className="btn btn-soft" href="/account/register">Create an account</Link></div></section></div></main>;
}
function OrdersPage() {
  const shop=useShop();
  return <main className="container page-main"><div className="section-heading"><div><h1 style={{fontSize:27,margin:0}}>Order history</h1><p>Demo orders placed in this browser appear here.</p></div></div><div className="account-layout"><AccountNav/><section>{shop.orders.length ? shop.orders.map(order=><div className="order-card" key={order.id}><div><small>ORDER REFERENCE</small><strong>{order.id}</strong></div><div><small>PLACED</small><strong>{order.date}</strong></div><div><small>STATUS</small><span className="order-status">{order.status}</span></div><div><strong>{money(order.total)}</strong><Link className="text-link" href={`/account/orders/${order.id}`}>View details <ArrowRight size={13}/></Link></div></div>) : <div className="empty-state"><PackageCheck size={35}/><h2>No demo orders yet</h2><p>Your order history will show here after a checkout demo.</p><Link className="btn btn-blue" href="/products">Find something useful</Link></div>}</section></div></main>;
}
function OrderDetailPage() {
  const [,params]=useRoute('/account/orders/:id');
  const shop=useShop();
  const order=shop.orders.find(item=>item.id===params?.id);
  if(!order) return <main className="container page-main"><div className="empty-state"><CircleHelp size={32}/><h2>We couldn't find that order.</h2><p>Try an order created in this browser, or browse your order history.</p><Link className="btn btn-blue" href="/account/orders">Order history</Link></div></main>;
  return <main className="container page-main"><div className="section-heading"><div><h1 style={{fontSize:27,margin:0}}>Order {order.id}</h1><p>Placed {order.date} · {order.status}</p></div><Link className="text-link" href="/account/orders"><ArrowLeft size={13}/> All orders</Link></div><div className="cart-layout"><section className="form-card"><h2 style={{fontSize:16,marginTop:0}}>Items in this order</h2>{order.items.map(row=>{const product=products.find(p=>p.id===row.productId);return product?<div className="order-item" key={row.productId}><ProductArtwork product={product}/><div><strong>{product.name}</strong><span>{row.quantity} × {money(product.price)}</span></div></div>:null})}</section><div className="cart-summary"><h2>Order details</h2><div className="summary-row"><span>Customer</span><strong>{order.customer}</strong></div><div className="summary-row"><span>Phone</span><strong>{order.phone}</strong></div><div className="summary-row total"><span>Demo total</span><strong>{money(order.total)}</strong></div><p style={{fontSize:10,color:'#778694'}}>No payment was collected. Zentora would confirm your order with you directly.</p></div></div></main>;
}
function DemoFormPage({register=false}:{register?:boolean}) {
  const [submitted,setSubmitted]=useState(false);
  return <main className="container page-main"><div className="auth-wrap"><div className="form-card"><span className="eyebrow" style={{background:'#edf5f9',color:'#1b638c',border:'none'}}><ShieldCheck size={13}/> DEMO ACCOUNT</span><h1 style={{fontSize:25,marginBottom:4}}>{register?'Create your account':'Welcome back'}</h1><p style={{fontSize:11,color:'#788794',marginTop:0}}>This form is a frontend demo — no account is created or authenticated.</p>{submitted?<div className="confirm-box"><CheckCircle2 size={20}/> Demo form complete. Authentication is not connected.</div>:<form onSubmit={e=>{e.preventDefault();setSubmitted(true)}}><div className="form-grid">{register&&<Field name="name" label="Full name" required placeholder="Your name"/>}<Field name="email" label="Email address" type="email" required placeholder="you@example.com"/><Field name="password" label="Password" type="password" required placeholder="At least 8 characters" full/></div><button className="btn btn-blue" style={{marginTop:16}} type="submit" data-testid="button-submit-account">{register?'Create demo account':'Sign in demo'} <ArrowRight size={14}/></button></form>}<p className="auth-switch">{register?'Already have an account?':'New to Zentora?'} <Link href={register?'/account/login':'/account/register'}>{register?'Sign in':'Create an account'}</Link></p></div></div></main>;
}
function TrackOrderPage() {
  const [tracked,setTracked]=useState(false);
  return <main className="container page-main"><div className="info-page"><span className="eyebrow" style={{background:'#edf5f9',color:'#1b638c',border:'none'}}><Truck size={13}/> ORDER SUPPORT</span><h1>Track your order</h1><p>Enter your order reference and the phone or email used at checkout. This demo shows a sample timeline only.</p><form className="track-form" onSubmit={e=>{e.preventDefault();setTracked(true)}}><Field name="order-ref" label="Order number" required placeholder="e.g. ZT-52481"/><Field name="phone-email" label="Phone or email" required placeholder="+254 7xx or email"/><button className="btn btn-blue" type="submit" data-testid="button-track-order">Track order <ArrowRight size={14}/></button></form>{tracked&&<div className="timeline">{['Order placed','Confirmed','Processing','Out for delivery','Delivered'].map((step,index)=><div className="timeline-step" key={step}><span className={index===0?'timeline-dot active':'timeline-dot'}>{index===0?<Check size={12}/>:index+1}</span><strong>{step}</strong><small>{index===0?'Demo status · Zentora order received':'Status updates will be confirmed by our team'}</small></div>)}</div>}</div></main>;
}
function InfoPage({kind}:{kind:'about'|'contact'|'help'|'returns'|'terms'|'privacy'}) {
  const info = {
    about:{title:'Everyday finds, with a local team behind them.',tag:'About Zentora',body:['Zentora is a Nairobi CBD-based Kenyan retailer for practical products that make everyday life, work and small businesses easier.','Our shelves bring together appliances, agriculture and incubator equipment, bikes, tablets, tools and home goods. We focus on clear product information, friendly help and convenient ways to shop.'],points:['Visit us at Accra Towers, 5th Floor, Shop B12','Pick up in Nairobi CBD or arrange countrywide delivery','Talk to our team before ordering via WhatsApp']},
    contact:{title:'Talk to a real person.',tag:'Contact Zentora',body:['Questions about stock, delivery or choosing the right product? Our Nairobi team is happy to help.'],points:['Phone: +254 795 974 591','Accra Towers, 5th Floor, Shop B12, Nairobi CBD','Walk-ins welcome · 8:30 AM–6:30 PM']},
    help:{title:'A little help goes a long way.',tag:'Help center',body:['We want shopping with Zentora to feel straightforward. Here are the basics for local pickup, delivery and placing an order.'],points:['Order through the website demo or message our team on WhatsApp','Choose Nairobi delivery, countrywide courier or CBD pickup at checkout','Payment preferences are discussed and confirmed directly with Zentora','Use Track order for a sample frontend tracking timeline']},
    returns:{title:'A clear, fair returns process.',tag:'Returns & refunds',body:['If something is not right, contact our team within 7 days of receiving your item. We will help review the issue and explain the available options.'],points:['Keep your proof of purchase and original packaging where possible','Items should be returned in good condition unless faulty','Refunds or replacements depend on the product and assessment','This demo page does not submit real return requests']},
    terms:{title:'Straightforward terms for shopping.',tag:'Terms & conditions',body:['These terms describe the intended use of the Zentora demo storefront. All products and order data are examples for demonstration.'],points:['Prices and availability shown are mock data and may change','Checkout does not process payments or create a real order with the retailer','Product information is a demonstration and should be confirmed before purchase','Use the site lawfully and do not rely on demo order or delivery statuses']},
    privacy:{title:'Your details stay in this demo browser.',tag:'Privacy policy',body:['This frontend demo stores cart, wishlist and placed demo order information in local browser storage so shopping flows can be explored.'],points:['No backend account, payment processing or authentication is connected','Demo order and contact details remain on the device/browser','Clear browser storage to remove this demo information','Do not enter sensitive or real payment information']},
  }[kind];
  const [sent,setSent]=useState(false);
  return <main className="container page-main"><article className="info-page"><span className="eyebrow" style={{background:'#edf5f9',color:'#1b638c',border:'none'}}>{info.tag}</span><h1>{info.title}</h1>{info.body.map(t=><p key={t}>{t}</p>)}<ul>{info.points.map(point=><li key={point}>{point}</li>)}</ul>{kind==='contact'&&<div className="contact-actions"><a className="btn btn-green" href={waLink('Hello Zentora, I have a question.')} target="_blank" rel="noreferrer"><MessageCircle size={15}/> WhatsApp the team</a><a className="btn btn-soft" href="tel:+254795974591"><Phone size={15}/> Call us</a><Link className="btn btn-soft" href="/track-order"><Truck size={15}/> Track an order</Link></div>}{kind==='help'&&<div className="help-links"><Link href="/track-order">Track an order <ArrowRight size={13}/></Link><Link href="/returns">Returns and refunds <ArrowRight size={13}/></Link><Link href="/contact">Contact support <ArrowRight size={13}/></Link></div>}</article></main>;
}
function NotFound() { return <main className="container not-found"><span className="category-label">404 · PAGE NOT FOUND</span><h1>That page went exploring.</h1><p style={{color:'#71808d',fontSize:12}}>The page may have moved, or the address may be incorrect.</p><Link className="btn btn-blue" href="/">Return to Zentora <ArrowRight size={14}/></Link></main>; }
function RoutedErrorBoundary({children}:{children:ReactNode}) { const [location] = useLocation(); return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>; }
function Router() {
  const [location] = useLocation();
  useEffect(()=>{const path=location.split('?')[0];const page=path==='/'?'Zentora Kenya | Everyday finds':path.startsWith('/products/')?'Product details':path==='/products'?'Shop products':path.slice(1).replaceAll('/',' · ');document.title=`${page} — Zentora Kenya`;},[location]);
  return <ShopProvider><RoutedErrorBoundary><div className="site-shell"><Header/><Switch>
    <Route path="/" component={HomePage}/>
    <Route path="/products"><CatalogPage/></Route>
    <Route path="/products/:slug" component={ProductDetail}/>
    <Route path="/category/:slug" component={CategoryPage}/>
    <Route path="/search" component={SearchPage}/>
    <Route path="/deals"><CuratedPage type="deals"/></Route>
    <Route path="/new-arrivals"><CuratedPage type="new"/></Route>
    <Route path="/best-sellers"><CuratedPage type="best"/></Route>
    <Route path="/cart" component={CartPage}/>
    <Route path="/checkout" component={CheckoutPage}/>
    <Route path="/account" component={AccountPage}/>
    <Route path="/account/login"><DemoFormPage/></Route>
    <Route path="/account/register"><DemoFormPage register/></Route>
    <Route path="/account/orders/:id" component={OrderDetailPage}/>
    <Route path="/account/orders" component={OrdersPage}/>
    <Route path="/account/wishlist" component={WishlistPage}/>
    <Route path="/track-order" component={TrackOrderPage}/>
    <Route path="/about"><InfoPage kind="about"/></Route>
    <Route path="/contact"><InfoPage kind="contact"/></Route>
    <Route path="/help"><InfoPage kind="help"/></Route>
    <Route path="/returns"><InfoPage kind="returns"/></Route>
    <Route path="/terms"><InfoPage kind="terms"/></Route>
    <Route path="/privacy"><InfoPage kind="privacy"/></Route>
    <Route component={NotFound}/>
  </Switch><Footer/><FloatingContact/></div></RoutedErrorBoundary></ShopProvider>;
}
function App() {
  return <QueryClientProvider client={queryClient}><TooltipProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router/></WouterRouter><Toaster/></TooltipProvider></QueryClientProvider>;
}
export default App;
