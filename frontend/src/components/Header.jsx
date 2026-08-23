import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Menu, X, ChevronDown, Phone, Mail } from 'lucide-react';
import { useCategories } from '../context/CategoriesContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import CategoryIcon from './CategoryIcon.jsx';

function Logo({ site }) {
  return (
    <Link to="/" className="flex items-center">
      <img
        src={site.logoDark || '/logo-genial-dark.png'}
        alt={site.brandName || 'GENIAL'}
        style={{ height: `${site.logoHeight || 80}px` }}
        className="w-auto"
      />
    </Link>
  );
}

function MegaMenu({ category, onNavigate }) {
  const cols = category.children?.length ? category.children : [];
  return (
    <div className="invisible absolute left-0 top-full z-40 w-[min(46rem,92vw)] pt-3 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
      <div className="max-h-[75vh] overflow-y-auto rounded-2xl border border-ink-100 bg-white p-6 shadow-xl">
        {cols.length ? (
          <div className="gap-8 [column-count:2] sm:[column-count:3]">
            {cols.map((sub) => (
              <div key={sub.id} className="mb-5 break-inside-avoid">
                <Link
                  to={`/categoria/${sub.slug}`}
                  onClick={onNavigate}
                  className="text-sm font-semibold text-ink-900 hover:text-genial-700"
                >
                  {sub.name}
                </Link>
                {sub.children?.length > 0 && (
                  <ul className="mt-2 space-y-1.5">
                    {sub.children.map((leaf) => (
                      <li key={leaf.id}>
                        <Link
                          to={`/categoria/${leaf.slug}`}
                          onClick={onNavigate}
                          className="text-xs text-ink-500 hover:text-genial-600"
                        >
                          {leaf.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-500">Ver todos los productos de {category.name}.</p>
        )}
        <div className="mt-5 border-t border-ink-100 pt-4">
          <Link
            to={`/categoria/${category.slug}`}
            onClick={onNavigate}
            className="text-sm font-semibold text-genial-700 hover:underline"
          >
            Ver todo en {category.name} →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const { tree } = useCategories();
  const { site } = useSite();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMobileCat, setOpenMobileCat] = useState(null);

  function submitSearch(e) {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/buscar?q=${encodeURIComponent(query.trim())}`);
      setQuery('');
      setMobileOpen(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      {/* Barra superior */}
      <div className="hidden bg-ink-900 text-ink-200 lg:block">
        <div className="container-x flex h-9 items-center justify-between text-xs">
          <span className="font-medium">{site.topbar}</span>
          <div className="flex items-center gap-5">
            {site.contact?.phone && (
              <a href={`tel:${site.contact.phone}`} className="flex items-center gap-1.5 hover:text-white">
                <Phone size={13} /> {site.contact.phone}
              </a>
            )}
            {site.contact?.email && (
              <a href={`mailto:${site.contact.email}`} className="flex items-center gap-1.5 hover:text-white">
                <Mail size={13} /> {site.contact.email}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Barra principal */}
      <div className="container-x flex h-28 items-center gap-4">
        <button
          className="lg:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Menú"
        >
          {mobileOpen ? <X /> : <Menu />}
        </button>
        <Logo site={site} />
        <form onSubmit={submitSearch} className="ml-auto hidden max-w-md flex-1 md:flex">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar botas, ruedas, sticks…"
              className="input pl-10"
            />
          </div>
        </form>
        <Link to="/contacto" className="btn-primary hidden sm:inline-flex">
          Contacto
        </Link>
      </div>

      {/* Barra de navegación (mega menú) */}
      <nav className="hidden border-t border-ink-100 lg:block">
        <div className="container-x flex items-center gap-1">
          <Link
            to="/"
            className="px-3 py-3 text-sm font-semibold text-ink-700 hover:text-genial-700"
          >
            Inicio
          </Link>
          {tree.map((cat) => (
            <div key={cat.id} className="group relative">
              <Link
                to={`/categoria/${cat.slug}`}
                className="flex items-center gap-1.5 px-3 py-3 text-sm font-semibold text-ink-700 hover:text-genial-700"
              >
                <CategoryIcon name={cat.icon} size={16} />
                {cat.name}
                {cat.children?.length > 0 && <ChevronDown size={14} className="opacity-60" />}
              </Link>
              <MegaMenu category={cat} />
            </div>
          ))}
          <Link
            to="/contacto"
            className="px-3 py-3 text-sm font-semibold text-ink-700 hover:text-genial-700"
          >
            Contacto
          </Link>
        </div>
      </nav>

      {/* Menú móvil */}
      {mobileOpen && (
        <div className="border-t border-ink-100 bg-white lg:hidden">
          <div className="container-x py-4">
            <form onSubmit={submitSearch} className="mb-4 md:hidden">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={18} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar…"
                  className="input pl-10"
                />
              </div>
            </form>
            <ul className="divide-y divide-ink-100">
              {tree.map((cat) => (
                <li key={cat.id} className="py-1">
                  <div className="flex items-center justify-between">
                    <Link
                      to={`/categoria/${cat.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 py-2 text-sm font-semibold text-ink-800"
                    >
                      <CategoryIcon name={cat.icon} size={16} />
                      {cat.name}
                    </Link>
                    {cat.children?.length > 0 && (
                      <button
                        onClick={() => setOpenMobileCat(openMobileCat === cat.id ? null : cat.id)}
                        className="p-2 text-ink-400"
                      >
                        <ChevronDown
                          size={18}
                          className={openMobileCat === cat.id ? 'rotate-180' : ''}
                        />
                      </button>
                    )}
                  </div>
                  {openMobileCat === cat.id && (
                    <ul className="ml-7 space-y-1 pb-2">
                      {cat.children.map((sub) => (
                        <li key={sub.id}>
                          <Link
                            to={`/categoria/${sub.slug}`}
                            onClick={() => setMobileOpen(false)}
                            className="block py-1 text-sm text-ink-500"
                          >
                            {sub.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}
