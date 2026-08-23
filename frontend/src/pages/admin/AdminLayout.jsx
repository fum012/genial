import { Navigate, NavLink, Outlet, Link } from 'react-router-dom';
import { LayoutDashboard, Package, FolderTree, Mail, LogOut, Store, Globe, Settings, AtSign } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import Loader from '../../components/Loader.jsx';

const NAV = [
  { to: '/admin', end: true, icon: LayoutDashboard, label: 'Resumen' },
  { to: '/admin/productos', icon: Package, label: 'Productos' },
  { to: '/admin/categorias', icon: FolderTree, label: 'Categorías' },
  { to: '/admin/mensajes', icon: Mail, label: 'Mensajes' },
  { to: '/admin/web/general', icon: Settings, label: 'General', group: 'Web' },
  { to: '/admin/web/home', icon: Globe, label: 'Inicio', group: 'Web' },
  { to: '/admin/config/email', icon: AtSign, label: 'Email', group: 'Configuración' },
];

export default function AdminLayout() {
  const { user, ready, logout } = useAuth();

  if (!ready) return <Loader label="Verificando sesión…" />;
  if (!user) return <Navigate to="/admin/login" replace />;

  return (
    <div className="flex min-h-screen bg-ink-50">
      {/* Sidebar */}
      <aside className="hidden w-60 flex-col bg-ink-950 text-ink-300 lg:flex">
        <div className="flex h-16 items-center px-6">
          <img src="/logo-genial-light.png" alt="GENIAL Authentic Hockey" className="h-7 w-auto" />
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV.map((item, i) => (
            <div key={item.to}>
              {item.group && (i === 0 || NAV[i - 1].group !== item.group) && (
                <p className="mb-1 mt-4 px-3 text-[10px] font-bold uppercase tracking-wider text-ink-500">
                  {item.group}
                </p>
              )}
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive ? 'bg-white text-ink-950' : 'hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <item.icon size={18} />
                {item.label}
              </NavLink>
            </div>
          ))}
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white/5 hover:text-white"
          >
            <Store size={18} /> Ver tienda
          </Link>
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-genial-300 hover:bg-white/5"
          >
            <LogOut size={18} /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Contenido */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-ink-100 bg-white px-4 sm:px-6">
          <div className="lg:hidden">
            <img src="/logo-genial-dark.png" alt="GENIAL Authentic Hockey" className="h-6 w-auto" />
          </div>
          <div className="ml-auto flex items-center gap-4 text-sm">
            <span className="text-ink-500">{user.email}</span>
            <button onClick={logout} className="btn-outline py-1.5 lg:hidden">
              <LogOut size={16} />
            </button>
          </div>
        </header>
        {/* Nav móvil */}
        <nav className="flex gap-1 overflow-x-auto border-b border-ink-100 bg-white px-4 py-2 lg:hidden">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-genial-600 text-white' : 'text-ink-600'
                }`
              }
            >
              <item.icon size={16} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
