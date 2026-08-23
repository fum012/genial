import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MessageCircle, Tag, Package, Truck, ShieldCheck, Headphones, Info, ChevronRight, Play,
  ZoomIn, X, ChevronLeft, Wrench, Check,
} from 'lucide-react';
import { api, formatPrice } from '../api.js';
import { videoInfo } from '../video.js';
import { setSeo, resetSeo, setJsonLd } from '../seo.js';
import { useSite } from '../context/SiteContext.jsx';
import Breadcrumb from '../components/Breadcrumb.jsx';
import ProductImage from '../components/ProductImage.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Loader from '../components/Loader.jsx';

export default function ProductPage() {
  const { slug } = useParams();
  const { site } = useSite();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getProduct(slug)
      .then((d) => {
        if (!active) return;
        setData(d);
        setActiveImg(0);
        const p = d.product;
        setSeo({
          title: p.meta_title || `${p.name} | Genial Solutions`,
          description:
            p.meta_description || p.short_desc || `${p.name} en Genial Solutions.`,
          keywords: p.meta_keywords,
          image: p.images?.[0],
          type: 'product',
        });
        const origin = window.location.origin;
        const abs = (u) => (u && u.startsWith('http') ? u : origin + u);
        const product = {
          '@type': 'Product',
          name: p.name,
          description: p.meta_description || p.short_desc || p.description || p.name,
          sku: p.sku || undefined,
          image: (p.images || []).map(abs),
          brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined,
          category: p.category_name,
          // Precio no público (B2B): ofrecemos disponibilidad sin precio.
          offers: {
            '@type': 'Offer',
            url: window.location.href,
            priceCurrency: 'EUR',
            availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
            ...(p.price != null ? { price: Number(p.price).toFixed(2) } : {}),
          },
        };
        const breadcrumb = {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: origin + '/' },
            {
              '@type': 'ListItem',
              position: 2,
              name: p.category_name,
              item: `${origin}/categoria/${p.category_slug}`,
            },
            { '@type': 'ListItem', position: 3, name: p.name, item: window.location.href },
          ],
        };
        setJsonLd({ '@context': 'https://schema.org', '@graph': [product, breadcrumb] });
      })
      .catch(() => active && setData(null))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
      resetSeo();
    };
  }, [slug]);

  // Cerrar el zoom con la tecla Escape.
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => e.key === 'Escape' && setLightbox(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  if (loading) return <Loader />;
  if (!data) {
    return (
      <div className="container-x py-20 text-center">
        <h1 className="text-2xl font-bold">Producto no encontrado</h1>
        <Link to="/" className="btn-primary mt-4">
          Volver al inicio
        </Link>
      </div>
    );
  }

  const { product, related } = data;
  const specs = product.specs && Object.keys(product.specs).length ? product.specs : null;
  const inStock = product.stock > 0;
  const hasOffer = product.old_price && product.price && product.old_price > product.price;

  // Media de la galería: imágenes + (opcional) vídeo al final.
  const vinfo = videoInfo(product.video_url);
  const media = [
    ...(product.images || []).map((src) => ({ type: 'image', src })),
    ...(vinfo ? [{ type: 'video', info: vinfo }] : []),
  ];
  const active = media[activeImg] || media[0];
  const imageIndices = media.map((m, i) => (m.type === 'image' ? i : -1)).filter((i) => i >= 0);
  const stepImage = (dir) => {
    if (imageIndices.length < 2) return;
    const pos = imageIndices.indexOf(activeImg);
    const next = imageIndices[(pos + dir + imageIndices.length) % imageIndices.length];
    setActiveImg(next);
  };

  const BENEFITS = [
    { icon: ShieldCheck, label: 'Calidad de competición' },
    { icon: Wrench, label: 'Fabricación propia GENIAL' },
    { icon: Truck, label: 'Envío a toda España' },
    { icon: Headphones, label: 'Asesoramiento experto' },
  ];
  const waLink = `https://wa.me/${(site.contact?.whatsapp || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    `Hola, me interesa el producto: ${product.name}`
  )}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[
          { name: product.category_name, to: `/categoria/${product.category_slug}` },
          { name: product.name },
        ]}
      />

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,520px)_1fr] lg:items-start">
        {/* Galería */}
        <div className="lg:sticky lg:top-28">
          <div className="group/gallery relative aspect-square overflow-hidden rounded-3xl bg-ink-50">
            {!active ? (
              <ProductImage product={product} rounded="rounded-none" />
            ) : active.type === 'image' ? (
              <button
                type="button"
                onClick={() => setLightbox(true)}
                className="group/zoom block h-full w-full cursor-zoom-in"
                aria-label="Ampliar imagen"
              >
                <img src={active.src} alt={product.name} className="h-full w-full object-contain p-8" />
                <span className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-ink-900/80 text-white opacity-0 transition group-hover/zoom:opacity-100">
                  <ZoomIn size={18} />
                </span>
              </button>
            ) : active.info.kind === 'file' ? (
              <video src={active.info.embedUrl} controls className="h-full w-full bg-black object-contain" />
            ) : (
              <iframe
                src={active.info.embedUrl}
                title="Vídeo del producto"
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}

            {media.length > 1 && (
              <>
                <button
                  onClick={() => setActiveImg((activeImg - 1 + media.length) % media.length)}
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink-800 shadow transition hover:bg-white"
                  aria-label="Anterior"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={() => setActiveImg((activeImg + 1) % media.length)}
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink-800 shadow transition hover:bg-white"
                  aria-label="Siguiente"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>
          {media.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2.5">
              {media.map((item, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`relative h-16 w-16 overflow-hidden rounded-lg border-2 bg-white transition ${
                    i === activeImg ? 'border-ink-900' : 'border-ink-100 hover:border-ink-300'
                  }`}
                >
                  {item.type === 'image' ? (
                    <img src={item.src} alt="" className="h-full w-full object-contain p-1" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-ink-900 text-white">
                      <Play size={20} fill="currentColor" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-400">
            {product.brand && <span className="text-ink-900">{product.brand}</span>}
            {product.brand && <span aria-hidden>·</span>}
            <Link to={`/categoria/${product.category_slug}`} className="hover:text-ink-700">
              {product.category_name}
            </Link>
          </div>

          <h1 className="mt-2 font-display text-4xl font-black uppercase leading-[1.05] tracking-tight text-ink-900 sm:text-5xl">
            {product.name}
          </h1>
          {product.sku && <p className="mt-2 text-sm text-ink-400">Ref. {product.sku}</p>}

          {product.short_desc && (
            <p className="mt-5 text-lg leading-relaxed text-ink-600">{product.short_desc}</p>
          )}

          {/* Beneficios con iconos circulares */}
          <div className="mt-7 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
            {BENEFITS.map((b) => (
              <div key={b.label} className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ink-300 text-ink-800">
                  <b.icon size={20} strokeWidth={1.6} />
                </span>
                <span className="text-sm font-medium text-ink-700">{b.label}</span>
              </div>
            ))}
          </div>

          <hr className="my-8 border-ink-100" />

          <h2 className="font-display text-xl font-bold text-ink-900">Pedido y consulta</h2>

          {/* Tarjeta principal (estilo "opción") */}
          <div className="mt-4 overflow-hidden rounded-2xl border-2 border-ink-900">
            <div className="flex items-center justify-between gap-3 bg-ink-900 px-5 py-3.5 text-white">
              <span className="flex items-center gap-2 font-bold">
                <Package size={18} /> Consulta / Pedido
              </span>
              <span className="flex items-baseline gap-2">
                <span className="font-display text-2xl font-black">{formatPrice(product.price)}</span>
                {hasOffer && (
                  <span className="text-sm text-ink-400 line-through">{formatPrice(product.old_price)}</span>
                )}
              </span>
            </div>
            <div className="bg-white p-5">
              <ul className="space-y-2.5 text-sm text-ink-600">
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600" />
                  {inStock ? 'Disponibilidad inmediata bajo consulta' : 'Disponible bajo pedido'}
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600" /> Envío a toda España
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600" /> Asesoramiento personalizado
                </li>
              </ul>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link to={`/contacto?producto=${encodeURIComponent(product.name)}`} className="btn-primary flex-1">
                  <MessageCircle size={18} /> Consultar / Pedir
                </Link>
                <a href={waLink} target="_blank" rel="noreferrer" className="btn-outline flex-1">
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Tarjeta secundaria: clubes */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-200 bg-ink-50 p-5">
            <div>
              <span className="flex items-center gap-2 font-bold text-ink-900">
                <ShieldCheck size={18} /> ¿Club o tienda?
              </span>
              <p className="mt-1 text-sm text-ink-500">
                Equipaciones y pedidos al por mayor con condiciones especiales.
              </p>
            </div>
            <Link to="/contacto" className="btn-outline py-2">
              Pedir presupuesto
            </Link>
          </div>

          {/* Características */}
          {specs && (
            <div className="mt-6 rounded-2xl border border-ink-100 bg-white p-6">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-ink-900">
                <Tag size={16} /> Características
              </h3>
              <dl className="divide-y divide-ink-100 text-sm">
                {Object.entries(specs).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-ink-500">{k}</dt>
                    <dd className="font-semibold text-ink-900">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Descripción */}
          {product.description && (
            <div className="mt-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-ink-900">
                <ChevronRight size={18} className="text-genial-600" /> Descripción
              </h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-600">
                {product.description}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Relacionados */}
      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="mb-6 text-2xl font-extrabold text-ink-900">También te puede interesar</h2>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Lightbox / zoom de imagen */}
      {lightbox && active?.type === 'image' && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink-950/90 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(false)}
        >
          <button
            onClick={() => setLightbox(false)}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="Cerrar"
          >
            <X size={22} />
          </button>

          {imageIndices.length > 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); stepImage(-1); }}
              className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              aria-label="Anterior"
            >
              <ChevronLeft size={26} />
            </button>
          )}

          <img
            src={active.src}
            alt={product.name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] object-contain"
          />

          {imageIndices.length > 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); stepImage(1); }}
              className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              aria-label="Siguiente"
            >
              <ChevronRight size={26} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
