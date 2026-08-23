import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, FolderTree, Mail, Star } from 'lucide-react';
import { api } from '../../api.js';
import Loader from '../../components/Loader.jsx';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    Promise.all([
      api.getProducts({ limit: 1 }),
      api.getProducts({ featured: 1, limit: 1 }),
      api.getCategoriesFlat(),
      api.getMessages(),
    ]).then(([prods, feat, cats, msgs]) => {
      setStats({
        products: prods.total,
        featured: feat.total,
        categories: cats.length,
        messages: msgs.length,
        unread: msgs.filter((m) => !m.is_read).length,
      });
    });
  }, []);

  if (!stats) return <Loader />;

  const cards = [
    { icon: Package, label: 'Productos', value: stats.products, to: '/admin/productos', color: 'bg-genial-600' },
    { icon: Star, label: 'Destacados', value: stats.featured, to: '/admin/productos', color: 'bg-amber-500' },
    { icon: FolderTree, label: 'Categorías', value: stats.categories, to: '/admin/categorias', color: 'bg-ink-700' },
    { icon: Mail, label: 'Mensajes', value: stats.messages, badge: stats.unread, to: '/admin/mensajes', color: 'bg-emerald-600' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-ink-900">Resumen</h1>
      <p className="mt-1 text-sm text-ink-500">Vista general de tu tienda Genial Solutions.</p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="relative flex items-center gap-4 rounded-xl border border-ink-100 bg-white p-5 shadow-card transition hover:-translate-y-0.5"
          >
            <span className={`flex h-12 w-12 items-center justify-center rounded-lg text-white ${c.color}`}>
              <c.icon size={22} />
            </span>
            <div>
              <p className="text-2xl font-black text-ink-900">{c.value}</p>
              <p className="text-sm text-ink-500">{c.label}</p>
            </div>
            {c.badge > 0 && (
              <span className="absolute right-4 top-4 rounded-full bg-genial-600 px-2 py-0.5 text-xs font-bold text-white">
                {c.badge} nuevos
              </span>
            )}
          </Link>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-ink-100 bg-white p-6">
        <h2 className="text-lg font-bold text-ink-900">Acciones rápidas</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/admin/productos" className="btn-primary">
            Gestionar productos
          </Link>
          <Link to="/admin/categorias" className="btn-outline">
            Gestionar categorías
          </Link>
          <Link to="/admin/mensajes" className="btn-outline">
            Ver mensajes
          </Link>
        </div>
      </div>
    </div>
  );
}
