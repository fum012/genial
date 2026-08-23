import { Link } from 'react-router-dom';
import ProductImage from './ProductImage.jsx';
import { formatPrice } from '../api.js';

export default function ProductCard({ product }) {
  const hasOffer = product.old_price && product.price && product.old_price > product.price;
  return (
    <Link
      to={`/producto/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-ink-100 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-white">
        <ProductImage
          product={product}
          fit="contain"
          rounded="rounded-none"
          className="p-4 transition group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.is_featured && (
            <span className="badge bg-genial-600 text-white">Destacado</span>
          )}
          {hasOffer && <span className="badge bg-ink-900 text-white">Oferta</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        {product.brand && (
          <span className="mb-1 text-xs font-semibold uppercase tracking-wide text-genial-600">
            {product.brand}
          </span>
        )}
        <h3 className="line-clamp-2 text-sm font-semibold text-ink-900 group-hover:text-genial-700">
          {product.name}
        </h3>
        {product.short_desc && (
          <p className="mt-1 line-clamp-2 text-xs text-ink-500">{product.short_desc}</p>
        )}
        <div className="mt-auto flex items-baseline gap-2 pt-3">
          <span className="text-lg font-bold text-ink-900">{formatPrice(product.price)}</span>
          {hasOffer && (
            <span className="text-sm text-ink-400 line-through">{formatPrice(product.old_price)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
