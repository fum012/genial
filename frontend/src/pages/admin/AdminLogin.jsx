import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-8 flex items-center justify-center">
          <img src="/logo-genial-light.png" alt="GENIAL Authentic Hockey" className="h-10 w-auto" />
        </Link>
        <div className="rounded-2xl bg-white p-8 shadow-xl">
          <h1 className="text-xl font-bold text-ink-900">Panel de administración</h1>
          <p className="mt-1 text-sm text-ink-500">Introduce tus credenciales para continuar.</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div>
              <label className="label">Contraseña</label>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <p className="rounded-lg bg-genial-50 px-3 py-2 text-sm text-genial-700">{error}</p>
            )}
            <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
              <LogIn size={18} />
              {loading ? 'Entrando…' : 'Entrar'}
            </button>
          </form>
        </div>
        <Link to="/" className="mt-6 block text-center text-sm text-ink-400 hover:text-white">
          ← Volver a la tienda
        </Link>
      </div>
    </div>
  );
}
