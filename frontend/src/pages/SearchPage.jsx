import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api } from '../api.js';
import { setSeo } from '../seo.js';
import ProductCard from '../components/ProductCard.jsx';
import Loader from '../components/Loader.jsx';

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const [input, setInput] = useState(q);
  const [result, setResult] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSeo({
      title: q ? `“${q}” | Buscar | Genial Solutions` : 'Buscar | Genial Solutions',
      description: 'Busca botas, ruedas, sticks, protecciones y más en Genial Solutions.',
    });
    setInput(q);
    setLoading(true);
    api
      .getProducts({ search: q || undefined, limit: 48 })
      .then(setResult)
      .finally(() => setLoading(false));
  }, [q]);

  function submit(e) {
    e.preventDefault();
    setParams(input.trim() ? { q: input.trim() } : {});
  }

  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-extrabold text-ink-900">Buscar productos</h1>
      <form onSubmit={submit} className="mt-5 max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={18} />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Buscar botas, ruedas, sticks…"
            className="input pl-10"
            autoFocus
          />
        </div>
      </form>

      <p className="mt-6 text-sm text-ink-500">
        {q ? (
          <>
            {result.total} resultado{result.total !== 1 ? 's' : ''} para <strong>“{q}”</strong>
          </>
        ) : (
          'Mostrando todo el catálogo'
        )}
      </p>

      {loading ? (
        <Loader />
      ) : result.items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-ink-200 py-16 text-center text-ink-500">
          No se encontraron productos. Prueba con otra búsqueda.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {result.items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
