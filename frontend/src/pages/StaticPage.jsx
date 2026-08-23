import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api.js';
import { setSeo } from '../seo.js';
import Breadcrumb from '../components/Breadcrumb.jsx';
import Loader from '../components/Loader.jsx';

export default function StaticPage() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getPage(slug)
      .then((pg) => {
        setPage(pg);
        setSeo({
          title: `${pg.title} | Genial Solutions`,
          description: (pg.body || '').slice(0, 155),
        });
      })
      .catch(() => setPage(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Loader />;
  if (!page) {
    return (
      <div className="container-x py-20 text-center">
        <h1 className="text-2xl font-bold">Página no encontrada</h1>
        <Link to="/" className="btn-primary mt-4">
          Volver al inicio
        </Link>
      </div>
    );
  }

  return (
    <div className="container-x py-10">
      <Breadcrumb items={[{ name: page.title }]} />
      <article className="mx-auto mt-6 max-w-3xl">
        <h1 className="font-display text-4xl font-black text-ink-900">{page.title}</h1>
        <div className="mt-6 whitespace-pre-line leading-relaxed text-ink-600">{page.body}</div>
      </article>
    </div>
  );
}
