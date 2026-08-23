import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api.js';
import { setSeo, setJsonLd } from '../seo.js';
import Breadcrumb from '../components/Breadcrumb.jsx';
import ProductCard from '../components/ProductCard.jsx';
import CategoryIcon from '../components/CategoryIcon.jsx';
import Loader from '../components/Loader.jsx';

export default function CategoryPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [products, setProducts] = useState({ items: [], total: 0, pages: 1, page: 1 });
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPage(1);
  }, [slug]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api.getCategory(slug), api.getProducts({ category: slug, sort, page })])
      .then(([cat, prods]) => {
        if (!active) return;
        setData(cat);
        setProducts(prods);
        const c = cat.category;
        setSeo({
          title: c.meta_title || `${c.name} | Genial Solutions`,
          description:
            c.meta_description ||
            c.description ||
            `${c.name}: catálogo de Genial Solutions, hockey patines y patinaje artístico.`,
        });
        const origin = window.location.origin;
        const items = [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: origin + '/' }];
        (cat.breadcrumb || []).forEach((b, i) =>
          items.push({
            '@type': 'ListItem',
            position: i + 2,
            name: b.name,
            item: `${origin}/categoria/${b.slug}`,
          })
        );
        setJsonLd({
          '@context': 'https://schema.org',
          '@graph': [{ '@type': 'BreadcrumbList', itemListElement: items }],
        });
      })
      .catch(() => active && setData(null))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [slug, sort, page]);

  if (loading && !data) return <Loader />;
  if (!data) {
    return (
      <div className="container-x py-20 text-center">
        <h1 className="text-2xl font-bold">Categoría no encontrada</h1>
        <Link to="/" className="btn-primary mt-4">
          Volver al inicio
        </Link>
      </div>
    );
  }

  const { category, breadcrumb, children } = data;
  const crumbItems = breadcrumb.map((b, i) =>
    i === breadcrumb.length - 1 ? { name: b.name } : { name: b.name, to: `/categoria/${b.slug}` }
  );

  return (
    <div>
      {/* Cabecera de categoría */}
      <div className="border-b border-ink-100 bg-white">
        <div className="container-x py-8">
          <Breadcrumb items={crumbItems} />
          <div className="mt-4 flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-genial-50 text-genial-600">
              <CategoryIcon name={category.icon} size={28} />
            </span>
            <div>
              <h1 className="text-3xl font-extrabold text-ink-900">{category.name}</h1>
              {category.description && (
                <p className="mt-1 max-w-2xl text-sm text-ink-500">{category.description}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container-x py-10">
        {/* Subcategorías */}
        {children.length > 0 && (
          <div className="mb-10">
            <h2 className="mb-4 text-lg font-bold text-ink-900">Subcategorías</h2>
            <div className="flex flex-wrap gap-2.5">
              {children.map((sub) => (
                <Link
                  key={sub.id}
                  to={`/categoria/${sub.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-4 py-2 text-sm font-medium text-ink-700 transition hover:border-genial-400 hover:text-genial-700"
                >
                  {sub.name}
                  <span className="rounded-full bg-ink-100 px-2 text-xs text-ink-500">
                    {sub.product_count}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Productos */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-500">
            {products.total} producto{products.total !== 1 ? 's' : ''}
          </p>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="input w-auto py-2 text-sm"
          >
            <option value="">Orden: relevancia</option>
            <option value="price_asc">Precio: menor a mayor</option>
            <option value="price_desc">Precio: mayor a menor</option>
            <option value="name">Nombre (A-Z)</option>
          </select>
        </div>

        {loading ? (
          <Loader />
        ) : products.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink-200 py-16 text-center text-ink-500">
            No hay productos en esta categoría todavía.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {products.items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}

        {/* Paginación */}
        {products.pages > 1 && (
          <div className="mt-10 flex justify-center gap-2">
            {Array.from({ length: products.pages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`h-9 w-9 rounded-lg text-sm font-semibold ${
                  n === products.page
                    ? 'bg-genial-600 text-white'
                    : 'bg-white text-ink-600 hover:bg-ink-100'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
