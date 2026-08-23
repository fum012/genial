// Muestra la imagen del producto o un placeholder de marca atractivo
// (degradado + iniciales) cuando no hay imagen. Evita imágenes rotas.

const GRADIENTS = [
  'from-genial-500 to-genial-700',
  'from-ink-700 to-ink-900',
  'from-genial-600 to-ink-900',
  'from-ink-800 to-genial-700',
];

function initials(text = '') {
  return text
    .replace(/[^a-zA-ZÀ-ÿ0-9 ]/g, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export default function ProductImage({ product, className = '', rounded = 'rounded-xl', fit = 'cover' }) {
  const images = product?.images || [];
  if (images.length > 0) {
    return (
      <img
        src={images[0]}
        alt={product.name}
        loading="lazy"
        className={`h-full w-full object-${fit} ${rounded} ${className}`}
      />
    );
  }
  const idx = (product?.id || product?.name?.length || 0) % GRADIENTS.length;
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${GRADIENTS[idx]} ${rounded} ${className}`}
    >
      <span className="font-display text-4xl font-black text-white/90 drop-shadow-sm">
        {initials(product?.name) || 'GS'}
      </span>
      <span className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-white/70">
        GENIAL
      </span>
    </div>
  );
}
