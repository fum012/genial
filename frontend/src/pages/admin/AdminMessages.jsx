import { useEffect, useState } from 'react';
import { Mail, MailOpen, Trash2, Phone } from 'lucide-react';
import { api } from '../../api.js';
import Loader from '../../components/Loader.jsx';

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  async function load() {
    setLoading(true);
    const data = await api.getMessages();
    setMessages(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function open(m) {
    setSelected(m);
    if (!m.is_read) {
      await api.markMessageRead(m.id);
      setMessages((list) => list.map((x) => (x.id === m.id ? { ...x, is_read: 1 } : x)));
    }
  }

  async function remove(m) {
    if (!confirm('¿Eliminar este mensaje?')) return;
    await api.deleteMessage(m.id);
    if (selected?.id === m.id) setSelected(null);
    await load();
  }

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-ink-900">Mensajes de contacto</h1>
      <p className="mb-6 text-sm text-ink-500">{messages.length} mensajes recibidos</p>

      {messages.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ink-200 py-16 text-center text-ink-500">
          Aún no hay mensajes.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
          <div className="space-y-2">
            {messages.map((m) => (
              <button
                key={m.id}
                onClick={() => open(m)}
                className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition ${
                  selected?.id === m.id
                    ? 'border-genial-300 bg-genial-50'
                    : 'border-ink-100 bg-white hover:border-ink-200'
                }`}
              >
                <span className={`mt-0.5 ${m.is_read ? 'text-ink-300' : 'text-genial-600'}`}>
                  {m.is_read ? <MailOpen size={18} /> : <Mail size={18} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`truncate text-sm ${m.is_read ? 'font-medium' : 'font-bold'} text-ink-900`}>
                      {m.name}
                    </span>
                    <span className="shrink-0 text-xs text-ink-400">
                      {new Date(m.created_at).toLocaleDateString('es-ES')}
                    </span>
                  </div>
                  <p className="truncate text-xs text-ink-500">{m.subject || m.message}</p>
                </div>
              </button>
            ))}
          </div>

          <div>
            {selected ? (
              <div className="rounded-xl border border-ink-100 bg-white p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-ink-900">{selected.subject || 'Sin asunto'}</h2>
                    <p className="mt-1 text-sm text-ink-500">
                      De <strong className="text-ink-700">{selected.name}</strong> ·{' '}
                      <a href={`mailto:${selected.email}`} className="text-genial-700 hover:underline">
                        {selected.email}
                      </a>
                    </p>
                    {selected.phone && (
                      <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-500">
                        <Phone size={13} /> {selected.phone}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => remove(selected)}
                    className="rounded-lg p-2 text-ink-400 hover:bg-genial-50 hover:text-genial-700"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <p className="mt-5 whitespace-pre-line border-t border-ink-100 pt-5 text-ink-700">
                  {selected.message}
                </p>
                <a href={`mailto:${selected.email}`} className="btn-primary mt-6">
                  Responder por email
                </a>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-ink-200 py-20 text-ink-400">
                Selecciona un mensaje para leerlo
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
