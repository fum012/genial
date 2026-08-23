import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumb({ items = [] }) {
  return (
    <nav className="flex flex-wrap items-center gap-1 text-sm text-ink-400">
      <Link to="/" className="flex items-center gap-1 hover:text-genial-700">
        <Home size={14} /> Inicio
      </Link>
      {items.map((item, i) => (
        <span key={item.slug || i} className="flex items-center gap-1">
          <ChevronRight size={14} />
          {item.to ? (
            <Link to={item.to} className="hover:text-genial-700">
              {item.name}
            </Link>
          ) : (
            <span className="font-medium text-ink-700">{item.name}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
