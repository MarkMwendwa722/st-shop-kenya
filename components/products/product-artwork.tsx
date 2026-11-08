import {
  Bike,
  Coffee,
  Sprout,
  Tablet,
  Wrench,
  Sofa,
  Home,
  CarFront,
  Sparkles,
} from 'lucide-react';
import type { Product } from '@/lib/data/products';

const visualIcon: Record<Product['visual'], typeof Bike> = {
  bike: Bike,
  appliance: Coffee,
  agriculture: Sprout,
  tablet: Tablet,
  tools: Wrench,
  furniture: Sofa,
  home: Home,
  auto: CarFront,
  care: Sparkles,
};

export function ProductArtwork({
  product,
  className = '',
}: {
  product: Product;
  className?: string;
}) {
  if (product.image) {
    return (
      <div className={`artwork has-photo ${className}`}>
        <img src={product.image} alt="" />
      </div>
    );
  }
  const Icon = visualIcon[product.visual];
  return (
    <div className={`artwork ${className}`} aria-label={`${product.category} illustration`}>
      <span className="artwork-halo" />
      <Icon size={94} strokeWidth={1.15} />
      <span className="artwork-caption">{product.brand}</span>
    </div>
  );
}
