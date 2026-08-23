import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-x flex flex-col items-center py-28 text-center">
      <span className="font-display text-7xl font-black text-genial-600">404</span>
      <h1 className="mt-4 text-2xl font-bold text-ink-900">Página no encontrada</h1>
      <p className="mt-2 text-ink-500">La página que buscas no existe o ha sido movida.</p>
      <Link to="/" className="btn-primary mt-6">
        Volver al inicio
      </Link>
    </div>
  );
}
