import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { api } from '../api.js';
import { setSeo, setJsonLd } from '../seo.js';
import { useCategories } from '../context/CategoriesContext.jsx';
import { FEATURE_ICONS, HOME_DEFAULTS, renderRich } from '../homeContent.jsx';
import CategoryIcon from '../components/CategoryIcon.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Loader from '../components/Loader.jsx';

// Enlace que funciona con rutas internas (/...) o externas (http...).
function CtaLink({ to, className, children }) {
  if (!to) return null;
  if (/^https?:\/\//.test(to)) {
    return (
      <a href={to} className={className} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  );
}

function Hero({ hero }) {
  return (
    <section className="relative overflow-hidden bg-ink-950 text-white">
      <div className="absolute inset-0 bg-gradient-to-br from-genial-700/40 via-ink-950 to-ink-950" />
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-genial-600/20 blur-3xl" />
      <div className="container-x relative grid items-center gap-10 py-20 lg:grid-cols-2 lg:py-28">
        <div>
          {hero.badge && (
            <span className="badge bg-white/10 text-white ring-1 ring-white/20">{hero.badge}</span>
          )}
          <h1 className="mt-4 font-display text-4xl font-black uppercase leading-tight sm:text-5xl lg:text-6xl">
            {renderRich(hero.title)}
          </h1>
          {hero.subtitle && <p className="mt-5 max-w-lg text-lg text-ink-300">{hero.subtitle}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            {hero.primaryText && (
              <CtaLink to={hero.primaryLink} className="btn bg-white text-ink-950 hover:bg-ink-100">
                {hero.primaryText} <ArrowRight size={18} />
              </CtaLink>
            )}
            {hero.secondaryText && (
              <CtaLink
                to={hero.secondaryLink}
                className="btn-outline border-white/20 bg-white/5 text-white hover:bg-white/10"
              >
                {hero.secondaryText}
              </CtaLink>
            )}
          </div>
        </div>
        <div className="hidden lg:block">
          <div className="grid grid-cols-2 gap-4">
            {['Botas GENIAL', 'Ruedas de competición', 'Sticks de carbono', 'Protecciones'].map(
              (t, i) => (
                <div
                  key={t}
                  className={`flex h-36 items-end rounded-2xl bg-gradient-to-br p-5 ${
                    ['from-genial-500 to-genial-700', 'from-ink-700 to-ink-900', 'from-ink-800 to-genial-700', 'from-genial-600 to-ink-900'][i]
                  }`}
                >
                  <span className="font-display text-lg font-bold">{t}</span>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { tree } = useCategories();
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState(HOME_DEFAULTS);

  useEffect(() => {
    setSeo({
      title: 'Genial Solutions - Hockey Patines y Patinaje Artístico',
      description:
        'Tienda de material de hockey sobre patines y patinaje artístico: botas, ruedas, sticks, protecciones, cascos y bolsas de la marca GENIAL y las mejores marcas del sector.',
      keywords: 'hockey patines, patinaje artístico, botas genial, ruedas, sticks, protecciones',
    });
    const origin = window.location.origin;
    setJsonLd({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          name: 'Genial Solutions',
          url: origin + '/',
          logo: origin + '/logo-genial-dark.png',
          description: 'Distribuciones Deportivas: hockey sobre patines y patinaje artístico.',
        },
        {
          '@type': 'WebSite',
          name: 'Genial Solutions',
          url: origin + '/',
          potentialAction: {
            '@type': 'SearchAction',
            target: `${origin}/buscar?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        },
      ],
    });
    api.getSettings('home').then((d) => d && Object.keys(d).length && setContent({ ...HOME_DEFAULTS, ...d }));
    api
      .getProducts({ featured: 1, limit: 8 })
      .then((d) => setFeatured(d.items))
      .finally(() => setLoading(false));
  }, []);

  const features = content.features?.length ? content.features : HOME_DEFAULTS.features;
  const cta = content.cta || HOME_DEFAULTS.cta;

  return (
    <div>
      <Hero hero={content.hero || HOME_DEFAULTS.hero} />

      {/* Ventajas */}
      <section className="border-b border-ink-100 bg-white">
        <div className="container-x grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => {
            const Icon = FEATURE_ICONS[f.icon] || FEATURE_ICONS.ShieldCheck;
            return (
              <div key={i} className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-genial-50 text-genial-600">
                  <Icon size={20} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-ink-900">{f.title}</h3>
                  <p className="text-xs text-ink-500">{f.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Categorías destacadas */}
      <section className="container-x py-16">
        <div className="mb-8">
          <h2 className="text-3xl font-extrabold text-ink-900">{content.categoriesTitle}</h2>
          {content.categoriesSubtitle && (
            <p className="mt-1 text-ink-500">{content.categoriesSubtitle}</p>
          )}
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tree.map((cat) => (
            <Link
              key={cat.id}
              to={`/categoria/${cat.slug}`}
              className="group relative flex h-44 flex-col justify-between overflow-hidden rounded-2xl bg-ink-900 p-6 text-white shadow-card transition hover:-translate-y-1"
            >
              <div className="absolute -bottom-6 -right-6 opacity-10 transition group-hover:opacity-20">
                <CategoryIcon name={cat.icon} size={120} />
              </div>
              <CategoryIcon name={cat.icon} size={28} className="text-white" />
              <div>
                <h3 className="font-display text-2xl font-bold">{cat.name}</h3>
                <p className="mt-1 text-sm text-ink-300">
                  {(cat.children?.length || 0)} subcategorías · explorar →
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Productos destacados */}
      <section className="container-x pb-8">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-3xl font-extrabold text-ink-900">{content.featuredTitle}</h2>
          <Link to="/buscar" className="text-sm font-semibold text-genial-700 hover:underline">
            Ver todo →
          </Link>
        </div>
        {loading ? (
          <Loader />
        ) : (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      {cta?.title && (
        <section className="container-x py-12">
          <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-genial-600 to-genial-800 px-8 py-12 text-center text-white sm:px-16">
            <h2 className="font-display text-3xl font-black sm:text-4xl">{cta.title}</h2>
            {cta.text && <p className="mx-auto mt-3 max-w-xl text-genial-100">{cta.text}</p>}
            {cta.buttonText && (
              <CtaLink to={cta.buttonLink} className="btn mt-6 bg-white text-genial-700 hover:bg-genial-50">
                {cta.buttonText} <ArrowRight size={18} />
              </CtaLink>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
